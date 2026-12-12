
import mysql from 'mysql2/promise';

var pool = mysql.createPool({
  host: process.env.RDS_HOST,
  user: process.env.RDS_USER,
  password: process.env.RDS_PASSWORD,
  database: process.env.RDS_DATABASE
});

// Lambda handler
export const handler = async (event) => {

  // Get actual inventory items
  const getItems = async () => {
    const [rows] = await pool.query(
      `SELECT
         categoryItems.itemID,
         categoryItems.name,
         categoryItems.catName,
         inventoryItems.priceDollar,
         inventoryItems.priceCent
       FROM inventories
       JOIN inventoryItems
         ON inventories.inventoryID = inventoryItems.inventoryID
       JOIN categoryItems
         ON inventoryItems.itemID = categoryItems.itemID
       WHERE inventories.dcID = ?`,
      [21] // QUANG
    );

    return rows;
  };

  // Get wishlist items
  const getWishlistItems = async () => {
    const [rows] = await pool.query(
      `SELECT categoryItems.*
       FROM wishlists
       JOIN wishlistItems
         ON wishlists.wishlistID = wishlistItems.wishlistID
       JOIN categoryItems
         ON wishlistItems.itemID = categoryItems.itemID
       WHERE wishlists.dcID = ?`,
      [21] // QUANG
    );

    return rows;
  };

  // Get categories
  const getCategories = async () => {
    const [rows] = await pool.query(
      'SELECT name FROM categories'
    );

    return rows;
  };

  // Get ALL available category items
  const getAvailableItems = async () => {
    const [rows] = await pool.query(
      `SELECT
         itemID,
         name,
         catName,
         lowDollar,
         lowCent,
         highDollar,
         highCent
       FROM categoryItems`
    );

    return rows;
  };

  try {
    console.log("Getting dashboard data...");

    const [inventory, wishlist, categories, availableItems] =
      await Promise.all([
        getItems(),
        getWishlistItems(),
        getCategories(),
        getAvailableItems()
      ]);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inventory,
        wishlist,
        categories,
        availableItems
      })
    };

  } catch (error) {
    console.error("DATABASE ERROR:", error);

    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: error.message
      })
    };
  }
};
