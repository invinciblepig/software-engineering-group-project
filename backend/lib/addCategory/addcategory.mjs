import { config } from './config.mjs'
import mysql from 'mysql2'

var pool = mysql.createPool({
  host: config.host,
  user: config.user,
  password: config.password,
  database: config.database
})

let addNewCategory = (name) => {
  return new Promise((resolve, reject) => {
    pool.query('INSERT INTO categories (name) VALUES (?)', [name], (error) => {
      if(error) {return reject(error)}
      else{return resolve("Successfully added " + name + " as category.")}
    });
  }) 
}

export const handler = async (event) => {
  let statusCode
  let result
  try {
    result = await addNewCategory(event.name);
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
