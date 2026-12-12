import mysql from 'mysql2/promise';

const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE,
  })

export const handler = async (event) => {
  try {
    const body = typeof event.body === "string"
      ? JSON.parse(event.body)
      : event.body;

    const {
      DCID,
      name,
      lowDollar,
      lowCent,
      highDollar,
      highCent,
      catName
    } = body;

    if (
      !DCID ||
      !name ||
      lowDollar == null ||
      lowCent == null ||
      highDollar == null ||
      highCent == null ||
      !catName
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify("Missing item information")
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

    // Generate next item ID
    let [row] = await pool.query(
      'SELECT itemID FROM categoryItems ORDER BY itemID DESC LIMIT 1'
    );

    let currentId;

    if (row.length === 0) {
      currentId = 1;
    } else {
      currentId = parseInt(row[0].itemID) + 1;
    }

    // Insert item into categoryItems
    await pool.query(
      `INSERT INTO categoryItems
       (itemID, name, lowDollar, lowCent, highDollar, highCent, catName)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [currentId, name, lowDollar, lowCent, highDollar, highCent, catName]
    );

    // Insert item into wishlistItems
    await pool.query(
      `INSERT INTO wishlistItems (wishlistID, itemID)
       VALUES (?, ?)`,
      [wishlistID, currentId]
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Wishlist item added successfully",
        itemID: currentId,
        wishlistID: wishlistID
      })
    };

  } catch (error) {
    console.error(error);

    return {
      statusCode: 400,
      body: JSON.stringify(error.message)
    };
  }
}