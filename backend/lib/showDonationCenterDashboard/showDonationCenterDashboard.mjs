
import mysql from 'mysql2/promise';

var pool = mysql.createPool({
  host: process.env.RDS_HOST,
  user: process.env.RDS_USER,
  password: process.env.RDS_PASSWORD,
  database: process.env.RDS_DATABASE
})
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
    [21] //QUANG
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


  try {
    console.log("Getting inventory...");

    const inventory = await getItems();
    console.log("Inventory retrieved:", inventory.length);

    const wishlist = await getWishlistItems();
    console.log("Wishlist retrieved:", wishlist.length);

    const categories = await getCategories();
    console.log("Categories retrieved:", categories.length);

    return {
      statusCode: 200,
      body: JSON.stringify({
        inventory,
        wishlist,
        categories
      })
    };

  } catch (error) {
    console.error("DATABASE ERROR:", error);

    return {
      statusCode: 500,
      body: JSON.stringify(error.message)
    };
  }
};
