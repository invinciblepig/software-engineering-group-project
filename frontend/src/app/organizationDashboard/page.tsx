'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { fetchAuthSession, signOut } from "aws-amplify/auth";

export default function organizationDashboard() {
    const [redraw, setRedraw] = React.useState(0);
    const [cat, setCats] = React.useState([])
    const [isCheckingAuth, setIsCheckingAuth] = useState(true)
    const router = useRouter()

    const checkSession = async () => {
        try {
        const session = await fetchAuthSession()
        const isLoggedIn = Boolean(session.tokens?.accessToken)

        if (!isLoggedIn) {
            router.replace('/loginOrganization')
        } else {
            setIsCheckingAuth(false)
        }

        } catch (error) {
        console.error('Error fetching auth session:' + error)
        router.replace('/loginOrganization')
        }
    }

    useEffect(() => {
    checkSession()
    }, [router])

    const logout = async () => {
        await signOut()
        await signOut({ global: true })
        setIsCheckingAuth(true)
        checkSession()
    }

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

    if (isCheckingAuth) {
        return <div>Loading dashboard...</div>
    }

    return (
    
    <div className={styles.page}>

        <Link href="/" className="button">
            Back To Main
        </Link>
        <Link href="/changePassword" className="button">
                Change Password
        </Link>
        <button 
        type="button" 
        onClick={logout} 
        >
        Log Out
        </button>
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