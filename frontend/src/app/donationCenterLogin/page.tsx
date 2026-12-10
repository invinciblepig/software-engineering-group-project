'use client'
import Image from "next/image";
import styles from "../page.module.css";
import React from 'react'
import Link from 'next/link';
import { useRouter } from 'next/navigation'
export default function donationCenterLogin() {
  const [redraw, setRedraw] = React.useState(0)
  const router = useRouter()


  const loginDonationCenter = async (name: String) => {
    let val = await handleLogin(name)

    let result = await val.json()
    if (result.statusCode == 200) {
      document.getElementById("response")!.textContent = "Login Success! " + JSON.stringify(result.body.token)


      const token = JSON.stringify(result.body.token)
      document.cookie = `token=${token}; path=/`

      await router.push('/donationCenterDashboard')
    } else {
      document.getElementById("response")!.textContent = "Login Failed... " + JSON.stringify(result.body)
    }
    // const payload = JSON.parse(result.body) as Payload;
  }

  const handleLogin = (name: String) => {
    let payload = { "DCUsername" : name }
    
    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/logindc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <main>
      <div>
      <Link href="/" className="button" style={{padding: "14px"}}>
        Back To Main
      </Link> 

      <Link href="/registerDonationCenter" className="button" style={{padding: "14px"}}>
        Register New Donation Center
      </Link>

      
      <Link href="/donationCenterDashboard" className="button" style={{padding: "14px"}}>
        Go to Donation Center Dashboard
      </Link>
      </div>

      <h1>
          Donation Center Login
      </h1>

      <input type="text" id="usernameText" placeholder="Enter Username"></input>
      <div>
        <button className="button" onClick={() => loginDonationCenter(
          (document.getElementById("usernameText") as HTMLInputElement).value
        )}>Login</button>
      </div>

      <div>
        <h1 id="response">Type Username to login</h1>
      </div>
    </main>
  );
}
