'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { fetchAuthSession } from "aws-amplify/auth";

export default function donationCenterDashboard() {
  const [redraw, setRedraw] = React.useState(0)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const router = useRouter()


  // useEffect(() => {
  // const checkSession = async () => {
  //   try {
  //     const session = await fetchAuthSession()
  //     const isLoggedIn = Boolean(session.tokens?.accessToken)

  //     if (!isLoggedIn) {
  //       router.replace('/donationCenterLogin')
  //     } else {
  //       setIsCheckingAuth(false)
  //     }

  //   } catch (error) {
  //     console.error('Error fetching auth session:' + error)
  //     router.replace('/donationCenterLogin')
  //   }
  // }

  // checkSession()
  // }, [router])


  const removeDonationCenter = async (id: number, username: string) => {
    let val = await response(id)
    let result = await val.json()
    if (id == undefined) {
      document.getElementById("response")!.textContent = "Donation center \"" + username + "\" does not exist"
    } else {
      document.getElementById("response")!.textContent = "Successfully removed donation center #" + id + ": "  + username
    }
  }

  const response = async (id:number) => {
    let payload = { "DCID" : id, "token" : "testashdgkfjahsdul"}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/removedc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  const loginDonationCenter = async (name: String) => {
    let val = await loginResponse(name)
    let result = await val.json()
    console.log(result.body.dcID)
    return result.body.dcID
  }

  const loginResponse = (name: String) => {
    let payload = { "DCUsername" : name }
    
    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/logindc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  // if (isCheckingAuth) {
  //   return <div>Loading dashboard...</div>
  // }

  return (
    <div>
      <main>
        <div style={{ textAlign: "center" }}><Link href="/" className="button" style={{padding: "14px"}}>
          Back To Main
        </Link>
        <div style={{ textAlign: "center" }}><Link href="/donationCenterLogin" className="button">
          Go to Login
        </Link></div>
        <div style={{ textAlign: "center" }}><h1>Donation Center Dashboard</h1></div>
        
        
        <input type="text" id="usernameInput" placeholder="enter Username"></input>
        <button className="button" onClick={async () => removeDonationCenter(
          (await loginDonationCenter((document.getElementById("usernameInput") as HTMLInputElement).value)),
          (document.getElementById("usernameInput") as HTMLInputElement).value
        )}>Remove Donation Center</button>
        <p id="response">removed donation center will show here</p></div>

      {/* <div>
      <p>Logged in as:</p>  
      <p>Insert User here</p>
      </div> */}
  

      </main>
    </div>
  );
}
