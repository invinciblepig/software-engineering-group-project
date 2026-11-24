'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'

export default function organizationDashboard() {
    const [redraw, setRedraw] = React.useState(0);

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
    return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Organization  Dashboard</h1>
        <b>Category Name: </b><input id="catName" type="text" />
        <button className="button" id = "addCatButton" onClick={() => addCategory()}>Add Category</button>
      </main>
    </div>
  );

}