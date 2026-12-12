import mysql from 'mysql2/promise';

const pool = mysql.createPool({
      host: 	process.env.RDS_HOST,
      user: 	process.env.RDS_USER,
      password: process.env.RDS_PASSWORD,
      database: process.env.RDS_DATABASE,
  })

export const handler = async (event) => {
  let result
  let code

  let CheckValidDCID = (id) => {
    return new Promise((resolve, reject) => {
      pool.query("SELECT dcID FROM donationCenters WHERE dcID=?", [id], (error, rows) => {
        if (error) { return reject(error.sqlMessage) }
        if ((rows) && (rows.length == 1)) {
          return resolve(rows[0].value)
        } else {
          return reject("unable to find dcID '" + id + "'")
        }
      })
    })
  }

  try {
    const [categoryItem] = await pool.promise().query(
      "SELECT itemID FROM categoryItems WHERE name = ?", [event.wishlistItem]
    )
    const [wishlist] = await pool.promise().query(
      "SELECT wishlistID FROM wishlists WHERE dcID = ?", [event.dcID]
    )
    const [results] = await pool.promise().query(
      "SELECT * FROM wishlistItems WHERE wishlistID = ? AND itemID = ?", [wishlist[0].wishlistID, categoryItem[0].itemID]
    )

    pool.query("DELETE FROM wishlistItems WHERE wishlistID = ? AND itemID = ?", [wishlist[0].wishlistID, categoryItem[0].itemID]) // deletes
    
    result = 
      {"Removed": results}
    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }

  const response = {
    statusCode: code,
    body: result
  };
  
  return response;
};
