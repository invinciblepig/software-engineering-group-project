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

    const { itemID } = body;
    const DCID = 21 //QUANG

    // Find the donation center's wishlist
    const [wishlists] = await pool.query(
      'SELECT wishlistID FROM wishlists WHERE dcID = ?',
      [DCID]
    );

    const wishlistID = wishlists[0].wishlistID;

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