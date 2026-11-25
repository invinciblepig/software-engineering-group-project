'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'

export default function organizationDashboard() {
    const [redraw, setRedraw] = React.useState(0);
    // const [tasks, setTasks] = React.useState([])

    const addCategory = () => {
        const categoryName = document.getElementById("catName") as HTMLInputElement
        if (categoryName.value != "") {
            let payload = {"name": categoryName.value}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            setRedraw(redraw + 1)    // ... and refresh display....
        }
    }

    const removeCategory = () => {
        const categoryName = document.getElementById("catName") as HTMLInputElement
        if (categoryName.value != "") {
            let payload = {"name": categoryName.value}
            const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory", 
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }).then((response) => response)
            setRedraw(redraw + 1)    // ... and refresh display....
        }
    }

    const categories = async () => {
        try {
            const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard", 
                {"method": "POST"}
            )
            let result = await response.json()
            document.getElementById("categories")!.textContent = result.body
        } catch (error) {
            console.log(error)
        }
        
    }
    let cats = categories()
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
        <p id="categories"></p>
        <button className="button" id = "addCatButton" onClick={() => addCategory()}>Add Category</button>
      </main>
    </div>
  );
}