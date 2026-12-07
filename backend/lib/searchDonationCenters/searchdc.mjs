import mysql from 'mysql2'

export const handler = async (event) => {
  let result
  let code

  var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
  })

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
    const [categoryItems] = await pool.promise().query(
      "SELECT itemID FROM categoryItems WHERE name = ?", [event.wishlistItem]
    )
    const [wishlistItems] = await pool.promise().query(
      "SELECT wishlistID FROM wishlistItems WHERE itemID in (" + categoryItems.join(",") + ")"
    )
    const [wishlists] = await pool.promise().query(
      "SELECT dcID FROM wishlistItems WHERE wishlistID in (" + wishlistItems.join(",") + ")"
    )
    const [results] = await pool.promise().query(
      "SELECT * FROM donationCenters WHERE dcID in (" + wishlists.join(",") + ")"
    )

    result = 
      {"DonationCenters": results}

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
