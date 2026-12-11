import mysql from 'mysql2'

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

  let getInventoryID = async (dcID) => {
    return new Promise((resolve, reject) => {
      pool.query('SELECT inventoryID FROM inventories WHERE dcID = ?',
        [event.dcID], (error, results) => {
          if (error) { return reject(error.sqlMessage) }
          console.log(results[0].inventoryID)
          return resolve(results[0].inventoryID)
        }
      )
    })
  }

  let addToInventory = async (itemID, dcID, dollar, cent) => {
    let inventoryID = await getInventoryID(dcID)
    return new Promise((resolve, reject) => {
      pool.query(
        `INSERT INTO inventoryItems (itemID, inventoryID, priceDollar, priceCent) VALUES (?, ?, ?, ?)`, 
        [itemID, inventoryID, dollar, cent], (error) => {
        if (error) { return reject(error.sqlMessage) }
        if (true) {
          return resolve("200")
        }
      })
    })
  }

  try {
    let inventoryID = event.inventoryID
    await Promise.all(
      event.box.map(e => {
        console.log(e.itemBoxID)
        return addToInventory(
          e.item.itemID,
          inventoryID,
          e.priceDollar,
          e.priceCent
        )
      })
    )
    result = {"status": "complete"}

    code = 200
  } catch (error) {
    result = "SQL error:" + error
    code = 400
  }
  const response = {
    statusCode: code,
    body: JSON.stringify(result),
  };
  return response;
};
