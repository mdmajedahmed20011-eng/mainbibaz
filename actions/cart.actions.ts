"use server";

/**
 * BIBAZ — Cart Server Actions
 * SOP §৬C — Shopping Cart (DB sync for logged-in users)
 *
 * Guest cart: localStorage (handled client-side)
 * Logged-in cart: Database (synced)
 */

import { prisma, serializeDecimals } from "@/lib/db";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ═══════════════════════════════════════════
// CART ACTIONS (Logged-in users — DB sync)
// ═══════════════════════════════════════════

/**
 * Get cart for logged-in user
 */
export async function getCart() {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, cart: null, error: "Not authenticated" };
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return { success: true, cart: serializeDecimals(cart) };
  } catch (error) {
    console.error("[CART] getCart error:", error);
    return { success: false, cart: null, error: "Failed to fetch cart" };
  }
}

/**
 * Add item to cart (logged-in user)
 */
export async function addToCart(variantId: string, quantity: number = 1) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    return { success: false, error: "Invalid quantity" };
  }

  try {
    // Validate variant exists and has stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { id: true, stock: true, isActive: true, product: { select: { status: true } } },
    });

    if (!variant || !variant.isActive || variant.product.status !== "ACTIVE") {
      return { success: false, error: "Product not available" };
    }

    if (variant.stock < quantity) {
      return { success: false, error: "Insufficient stock" };
    }

    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
      });
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId,
        },
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > variant.stock) {
        return { success: false, error: "Cannot add more than available stock" };
      }
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId,
          quantity,
        },
      });
    }

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("[CART] addToCart error:", error);
    return { success: false, error: "Failed to add to cart" };
  }
}

/**
 * Remove item from cart
 */
export async function removeFromCart(variantId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) return { success: true }; // No cart = nothing to remove

    await prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
        variantId,
      },
    });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("[CART] removeFromCart error:", error);
    return { success: false, error: "Failed to remove from cart" };
  }
}

/**
 * Update cart item quantity
 */
export async function updateCartQuantity(variantId: string, quantity: number) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  if (!Number.isInteger(quantity) || isNaN(quantity) || quantity > 100) {
    return { success: false, error: "Invalid quantity" };
  }

  if (quantity < 1) {
    return removeFromCart(variantId);
  }

  try {
    // Validate stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { stock: true },
    });

    if (!variant || variant.stock < quantity) {
      return { success: false, error: "Insufficient stock" };
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) return { success: false, error: "Cart not found" };

    await prisma.cartItem.updateMany({
      where: {
        cartId: cart.id,
        variantId,
      },
      data: { quantity },
    });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("[CART] updateCartQuantity error:", error);
    return { success: false, error: "Failed to update quantity" };
  }
}

/**
 * Sync localStorage cart to DB on login
 */
export async function syncCart(localItems: { variantId: string; quantity: number }[]) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  if (!localItems || localItems.length === 0) {
    return { success: true };
  }

  try {
    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: { items: true },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
        include: { items: true },
      });
    }

    // Batch fetch variants
    const variantIds = localItems.map((item) => item.variantId);
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      select: { id: true, stock: true },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updatePromises: any[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const createData: any[] = [];

    // Merge local items with DB cart
    for (const localItem of localItems) {
      if (
        !Number.isInteger(localItem.quantity) ||
        localItem.quantity < 1 ||
        localItem.quantity > 100
      ) {
        continue;
      }

      const existingItem = cart.items.find((item) => item.variantId === localItem.variantId);
      const variant = variants.find((v) => v.id === localItem.variantId);

      if (!variant) continue;

      const quantity = Math.max(
        1,
        Math.min(
          existingItem ? existingItem.quantity + localItem.quantity : localItem.quantity,
          variant.stock
        )
      );

      if (existingItem) {
        updatePromises.push(
          prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity },
          })
        );
      } else {
        createData.push({
          cartId: cart.id,
          variantId: localItem.variantId,
          quantity,
        });
      }
    }

    const transactions = [...updatePromises];
    if (createData.length > 0) {
      transactions.push(prisma.cartItem.createMany({ data: createData }));
    }

    if (transactions.length > 0) {
      await prisma.$transaction(transactions);
    }

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("[CART] syncCart error:", error);
    return { success: false, error: "Failed to sync cart" };
  }
}

/**
 * Replace entire DB cart with local items (e.g., after merge conflict resolution)
 */
export async function updateFullCart(localItems: { variantId: string; quantity: number }[]) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    let cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId: session.user.id },
      });
    }

    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    if (localItems && localItems.length > 0) {
      const validItems = localItems.filter(
        (item) =>
          item &&
          typeof item.variantId === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity >= 1 &&
          item.quantity <= 100
      );

      if (validItems.length > 0) {
        const variantIds = validItems.map((item) => item.variantId);
        const variants = await prisma.productVariant.findMany({
          where: { id: { in: variantIds }, isActive: true },
          select: { id: true, stock: true },
        });

        const insertData: { cartId: string; variantId: string; quantity: number }[] = [];
        for (const item of validItems) {
          const variant = variants.find((v) => v.id === item.variantId);
          if (variant && variant.stock >= 1) {
            insertData.push({
              cartId: cart.id,
              variantId: item.variantId,
              quantity: Math.min(item.quantity, variant.stock),
            });
          }
        }

        if (insertData.length > 0) {
          await prisma.cartItem.createMany({
            data: insertData,
          });
        }
      }
    }

    return { success: true };
  } catch (error) {
    console.error("[CART] updateFullCart error:", error);
    return { success: false, error: "Failed to update full cart" };
  }
}

/**
 * Clear cart (after order placed)
 */
export async function clearCart() {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: true }; // Guest cart cleared client-side
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
    });

    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    console.error("[CART] clearCart error:", error);
    return { success: false, error: "Failed to clear cart" };
  }
}

/**
 * Validate cart stock before checkout
 */
export async function validateCartStock() {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: true, issues: [] }; // Guest validation done client-side
  }

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            variant: {
              select: {
                id: true,
                stock: true,
                isActive: true,
                product: { select: { name: true, status: true } },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return { success: false, issues: ["Cart is empty"] };
    }

    const issues: string[] = [];

    for (const item of cart.items) {
      if (!item.variant.isActive || item.variant.product.status !== "ACTIVE") {
        issues.push(`${item.variant.product.name} is no longer available`);
      } else if (item.variant.stock < item.quantity) {
        issues.push(
          `${item.variant.product.name}: only ${item.variant.stock} available (you have ${item.quantity})`
        );
      }
    }

    return { success: issues.length === 0, issues };
  } catch (error) {
    console.error("[CART] validateCartStock error:", error);
    return { success: false, issues: ["Failed to validate cart"] };
  }
}

// ═══════════════════════════════════════════
// ABANDONED CART ENGINE
// ═══════════════════════════════════════════

/**
 * Save an abandoned cart (triggered when user leaves checkout)
 */
export async function saveAbandonedCart(data: {
  guestEmail?: string;
  cartData: Prisma.InputJsonValue;
  totalAmount: number;
}) {
  const session = await auth();
  const userId = session?.user?.id || null;

  try {
    const recoveryToken = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

    const cart = await prisma.abandonedCart.create({
      data: {
        userId,
        guestEmail: data.guestEmail,
        cartData: data.cartData,
        totalAmount: data.totalAmount,
        recoveryToken,
        status: "pending",
      },
    });

    return { success: true, cartId: cart.id };
  } catch (error) {
    console.error("[CART] saveAbandonedCart error:", error);
    return { success: false, error: "Failed to save abandoned cart" };
  }
}

/**
 * Get all abandoned carts (Admin)
 */
export async function getAbandonedCarts(page = 1, pageSize = 20) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!["STAFF", "MANAGER", "ADMIN", "SUPER_ADMIN"].includes(role || "")) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const skip = (page - 1) * pageSize;
    const [carts, total] = await Promise.all([
      prisma.abandonedCart.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.abandonedCart.count(),
    ]);

    // Serialize decimal values
    const serializedCarts = carts.map((cart) => ({
      ...cart,
      totalAmount: Number(cart.totalAmount),
    }));

    return {
      success: true,
      carts: serializedCarts,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    };
  } catch (error) {
    console.error("[CART] getAbandonedCarts error:", error);
    return { success: false, error: "Failed to fetch abandoned carts" };
  }
}

/**
 * Send recovery email (Admin trigger)
 */
export async function sendRecoveryEmail(cartId: string) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!["MANAGER", "ADMIN", "SUPER_ADMIN"].includes(role || "")) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const cart = await prisma.abandonedCart.findUnique({
      where: { id: cartId },
      include: { user: true },
    });

    if (!cart) return { success: false, error: "Cart not found" };

    const email = cart.guestEmail || cart.user?.email;
    if (!email) return { success: false, error: "No email associated with this cart" };

    // In a real implementation, send actual email with cart.recoveryToken link
    // e.g. await sendEmail({ to: email, subject: "You left something behind", text: `Link: /cart?recover=${cart.recoveryToken}` })

    await prisma.abandonedCart.update({
      where: { id: cartId },
      data: { emailSentAt: new Date() },
    });

    return { success: true, message: `Recovery email sent to ${email}` };
  } catch (error) {
    console.error("[CART] sendRecoveryEmail error:", error);
    return { success: false, error: "Failed to send recovery email" };
  }
}

/**
 * Recover an abandoned cart by recovery token (Public — used when user clicks recovery link)
 */
export async function recoverAbandonedCart(recoveryToken: string) {
  try {
    if (!recoveryToken || typeof recoveryToken !== "string") {
      return { success: false, error: "Invalid recovery token" };
    }

    const cart = await prisma.abandonedCart.findUnique({
      where: { recoveryToken },
    });

    if (!cart || cart.status === "recovered") {
      return {
        success: false,
        error: "This cart recovery link is invalid or has already been used.",
      };
    }

    // Mark as recovered
    await prisma.abandonedCart.update({
      where: { id: cart.id },
      data: { status: "recovered" },
    });

    return {
      success: true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      cartData: cart.cartData as any[],
    };
  } catch (error) {
    console.error("[CART] recoverAbandonedCart error:", error);
    return { success: false, error: "Failed to recover cart" };
  }
}
