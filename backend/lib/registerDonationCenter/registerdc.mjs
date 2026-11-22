import mysql from 'mysql2'

// define OUTSIDE so it closes automatically
const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE,
      multipleStatements: true
  })

export const handler = async (event) => {
  let result
  let code

  let CheckValidUsername = (name) => {

  }

  let CheckValidAddress = (address) => {

  }

  let registerDonationCenter = async (name, address, long, lat) => {
    // get the length of the donationCenters table
    const [countResult] = await pool.promise().query(
      "SELECT COUNT(*) AS row_count FROM donationCenters")

    // find the dcid, inventoryID, and wishlistID of the last entry in of donationCenters
    const [lastEntry] = await pool.promise().query(
      "SELECT dcID, inventoryID, wishlistID FROM donationCenters ORDER BY dcID DESC LIMIT 1"
    )
    
    let nextDCID = 1
    let nextInventoryID = 1
    let nextWishlistID = 1
    
    if (lastEntry.length > 0) {
      nextDCID = lastEntry[0].dcID + 1
      nextInventoryID = lastEntry[0].inventoryID + 1
      nextWishlistID = lastEntry[0].wishlistID + 1
    }
      
    return new Promise((resolve, reject) => {
      pool.query(
        "INSERT INTO wishlists VALUES (?); INSERT INTO inventories VALUES (?); INSERT INTO donationCenters VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", 
        [nextWishlistID,
        nextInventoryID,
        nextDCID, name, address, lat, long, 0, 0, 0, nextInventoryID, nextWishlistID], (error, rows) => {

        if (error) { return reject(error.sqlMessage) }
        if (true) {
          return resolve("200")
        } else {
          return reject("unable to find username '" + name + "'")
        }
      })
    })
  }
  
  try {
    await registerDonationCenter(event.username, event.address, event.long, event.lat)
    let username = event.username
    result = "creation of user '" + username + "' success"
    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }

  const response = {
    statusCode: code,
    body: JSON.stringify(result),
  };
  
  return response
}
