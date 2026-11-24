'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { Model } from './model'

export default function donationCenterDashboard() {
  const [model, setModel] = React.useState(new Model())
  const [redraw, setRedraw] = React.useState(0)

  /**
   * Pagination for donation centers
   * @param paginate if -1, reduce page number, if 1, increase page number, if 0, stay the same
   */
  const listDonationCenters = async (paginate: number) => {
    //document.getElementById("response")!.textContent = "???"
    if (paginate == -1 && model.current_page != 0) {
      model.current_page--
    } else if (paginate == 1) {
      model.current_page++
    }
    let val = await response(model.current_page * model.page_length + 1, model.current_page * model.page_length + model.page_length)
    //let val = await response(1, 3)
    let result = await val.json()
    document.getElementById("response")!.textContent = JSON.stringify(result)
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
        <button className="paginateDown" onClick={() => listDonationCenters(-1)}>last page</button>
        <button className="button" onClick={() => listDonationCenters(0)}>List Donation Centers</button>
        <button className="paginateUp" onClick={() => listDonationCenters(1)}>next page</button>
        <p id="response">test</p>
      </main>
    </div>
  );
}
