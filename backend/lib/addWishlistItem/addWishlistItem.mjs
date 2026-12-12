import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.RDS_HOST,
  user: process.env.RDS_USER,
  password: process.env.RDS_PASSWORD,
  database: process.env.RDS_DATABASE
});

export const handler = async (event) => {
  try {
    const body = typeof event.body === "string"
      ? JSON.parse(event.body)
      : event.body;

    const { DCID, itemID } = body;

    if (DCID == null || itemID == null) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: "Missing DCID or itemID"
        })
      };
    }

    // Find the donation center's wishlist
    const [wishlists] = await pool.query(
      'SELECT wishlistID FROM wishlists WHERE dcID = ?',
      [DCID]
    );

    if (wishlists.length === 0) {
      throw new Error("Wishlist not found");
    }

    const wishlistID = wishlists[0].wishlistID;

    // Check that the selected item exists
    const [items] = await pool.query(
      'SELECT itemID FROM categoryItems WHERE itemID = ?',
      [itemID]
    );

    if (items.length === 0) {
      throw new Error("Item not found");
    }

    // Check whether the item is already in this wishlist
    const [existingItems] = await pool.query(
      `SELECT itemID
       FROM wishlistItems
       WHERE wishlistID = ? AND itemID = ?`,
      [wishlistID, itemID]
    );

    if (existingItems.length > 0) {
      return {
        statusCode: 409,
        body: JSON.stringify({
          message: "Item is already in the wishlist"
        })
      };
    }

    // Add the existing item to the wishlist
    await pool.query(
      `INSERT INTO wishlistItems (wishlistID, itemID)
       VALUES (?, ?)`,
      [wishlistID, itemID]
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Wishlist item added successfully",
        itemID: itemID,
        wishlistID: wishlistID
      })
    };

  } catch (error) {
    console.error("ADD WISHLIST ERROR:", error);

    return {
      statusCode: 400,
      body: JSON.stringify({
        message: error.message
      })
    };
  }
};