/* What V8 adds to the projects in src/data/projects.tsx: the story of the hard part. The colours of V8 are in paint.tsx. */
export type Story = {
  hard: { title: string; text: string; file: string; code: string };
};

export const STORIES: Record<string, Story> = {
  gearloop: {
    hard: {
      title: "One price, everywhere",
      text: "A rental gets cheaper after 3 days and again after 7. The item card, the calendar and the total must always agree, so every price rule is in one file and every screen asks that file.",
      file: "src/lib/pricing.ts",
      code: `/** The per-day rate for a booking of \`days\` days. */
export function dayRate(item, days) {
  if (days >= 7) return item.prices.sevenPlus;
  if (days >= 3) return item.prices.threePlus;
  return item.prices.oneDay;
}

/** Rent for \`days\` days at the tier rate for that length. */
export function rentFor(item, days) {
  return dayRate(item, days) * days;
}`,
    },
  },
  eventify: {
    hard: {
      title: "Paid once, counted once",
      text: "Stripe can send the same payment message again. The server first saves the number of the message, and the database refuses a number it already has. The second message stops there, so nobody gets double tickets.",
      file: "backend/controllers/paymentController.js",
      code: `try {
  // Exactly-once processing guard using unique index
  await StripeWebhookEvent.create({
    stripeEventId: event.id,
    eventType: event.type
  });
} catch (error) {
  if (error.code === 11000) {
    // Duplicate webhook received, ignoring
    return res.json({ received: true });
  }
  return res.status(500).send("Internal Server Error");
}`,
    },
  },
  camera: {
    hard: {
      title: "The last camera goes to one person",
      text: "The stock check, the order and the new count happen as one step in the database. If any part fails, all of it is undone, so there is never an order without a camera.",
      file: "backend/Controller/userAuthController.js",
      code: `session.startTransaction();

const product = await Product.findById(item.product).session(session);
if (product.quantity < item.quantity) {
  await session.abortTransaction();
  return res.status(400).json({ message: "Insufficient quantity" });
}

await order.save({ session });
product.quantity -= item.quantity;
await product.save({ session });

await session.commitTransaction();`,
    },
  },
};
