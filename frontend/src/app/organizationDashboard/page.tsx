'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'

export default function organizationDashboard() {
    const [redraw, setRedraw] = React.useState(0);
    const [cat, setCats] = React.useState([])

    const addCategory = async () => {
        const categoryName = document.getElementById("catName") as HTMLInputElement
        if (categoryName.value != "") {
            let payload = {"name": categoryName.value}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            await categories()
            setRedraw(redraw + 1)  
        }
    }

    const removeCategory = async () => {
        const categoryName = document.getElementById("catName") as HTMLInputElement
        if (categoryName.value != "") {
            let payload = {"name": categoryName.value}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/removeCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            await categories()
            setRedraw(redraw + 1)  
        }
    }

    const categories = async () => {
        try {
            const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard", 
                {"method": "POST"}
            )
            let result = await response.json()
            setCats(result.body)
        } catch (error) {
            console.log(error)
        }
        
    }
    categories()
    return (
    
    <div className={styles.page}>

        <Link href="/" className="button">
            Back To Main
        </Link>
        <Link href="/changePassword" className="button">
                Change Password
            </Link>
      <main className={styles.main}>
        <h1>Organization  Dashboard</h1>
        <b>Category Name: </b><input id="catName" type="text" />
        <p> List of Categories: </p>
        <p id="categories">{cat}</p>
        <button className="button" id = "addCatButton" onClick={() => addCategory()}>Add Category</button>
        <button className="button" id = "removeCatButton" onClick={() => removeCategory()}>Remove Category</button>

      </main>
    </div>
  );
}