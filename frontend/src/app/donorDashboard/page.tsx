'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'

export default function donationCenterDashboard() {
  const [redraw, setRedraw] = React.useState(0)

  const listDonationCenters = async (start:number, end:number) => {
    let val = await response(start, end)
    let result = await val.json()
    document.getElementById("response")!.textContent = JSON.stringify(result.body)
  }

  const response = async (start:number, end:number) => {
    let payload = {"startEntry": start, "endEntry": end}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/listdc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Donor Dashboard</h1>
        <input type="number" id="startInput" placeholder="start"></input>
        <input type="number" id="endInput" placeholder="end"></input>
        <button className="button" onClick={() => listDonationCenters(
          (document.getElementById("startInput") as HTMLInputElement).valueAsNumber,
          (document.getElementById("endInput") as HTMLInputElement).valueAsNumber
        )}>List Donation Centers</button>
        <p id="response">test</p>
      </main>
    </div>
  );
}
