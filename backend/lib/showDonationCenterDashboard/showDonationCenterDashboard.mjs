
import { config } from './config.mjs'
import mysql from 'mysql2'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

// Get inventory ID
let getInvID = async () => {
  return new Promise((resolve, reject) => {
    pool.query(
      'SELECT inventoryID FROM inventories WHERE dcID = ?',
      [21], // QUANG QUANG QUANG, switch this with donationcenterID
      (error, rows) => {
        if (error) return reject(error)
        return resolve(rows[0]?.inventoryID)
      }
    )
  })
}

// Get item IDs
let getItemIDs = async () => {
  const invID = await getInvID()

  if (invID === undefined) return []

  return new Promise((resolve, reject) => {
    pool.query(
      'SELECT itemID FROM inventoryItems WHERE inventoryID = ?',
      [invID],
      (error, rows) => {
        if (error) return reject(error)
        return resolve(rows.map(row => row.itemID))
      }
    )
  })
}

// Get actual items
let getItems = async () => {
  return new Promise((resolve, reject) => {
    pool.query(
      `SELECT categoryItems.*
       FROM inventories
       JOIN inventoryItems
         ON inventories.inventoryID = inventoryItems.inventoryID
       JOIN categoryItems
         ON inventoryItems.itemID = categoryItems.itemID
       WHERE inventories.dcID = ?`,
      [21],
      (error, rows) => {
        if (error) return reject(error)
        return resolve(rows)
      }
    )
  })
}


// Get wishlist items
let getWishlistItems = async () => {
  return new Promise((resolve, reject) => {
    pool.query(
      `SELECT categoryItems.*
       FROM wishlists
       JOIN wishlistItems
         ON wishlists.wishlistID = wishlistItems.wishlistID
       JOIN categoryItems
         ON wishlistItems.itemID = categoryItems.itemID
       WHERE wishlists.dcID = ?`,
      [21], //QUANG QUANG QUANG, CHANGE THIS PWETTY PWEASE
      (error, rows) => {
        if (error) return reject(error)
        return resolve(rows)
      }
    )
  })
}



// Lambda handler
export const handler = async (event) => {
  try {
    const inventory = await getItems()
    const wishlist = await getWishlistItems()
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        inventory: inventory,
        wishlist: wishlist
      })
    }

  } catch (error) {
    return {
      statusCode: 400,
      body: JSON.stringify(error.sqlMessage || error.message)
    }
  }
}