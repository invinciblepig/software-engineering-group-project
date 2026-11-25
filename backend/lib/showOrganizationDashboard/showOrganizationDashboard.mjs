import mysql from 'mysql2'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

let showOrganizationDashboard = () => {
  return new Promise((resolve, reject) => {
    pool.query('SELECT * FROM categories', (error,rows) => {
      if(error) {return reject(error)}
      else{return resolve(rows)}
    });
  }) 
}

export const handler = async (event) => {
  let statusCode
  let result
  try {
    result = await showOrganizationDashboard();
    statusCode = 200
  } catch (error) {
    statusCode = 400
    result = error.sqlMessage;
  }
  
  const response = {
    statusCode: statusCode,
    body: JSON.stringify(result)
  };
  return response;
  
};
