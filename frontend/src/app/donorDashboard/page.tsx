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
    } else if (paginate == 1 && model.donation_centers.length > 0) {
      model.current_page++
    }
    document.getElementById("page")!.textContent = "Page " + model.current_page

    let val = await response(model.current_page * model.page_length + 1, model.current_page * model.page_length + model.page_length)
    //let val = await response(1, 3)
    let result = await val.json()
    model.donation_centers = ""
    try {
      for (const c of result.body.DonationCenters) {
        model.donation_centers += "\n" + c.username + "\nunique dcID: " + c.dcID + "\n" + c.address + "\nlat: " + c.longitude + " long: " + c.latitude + "\n"
      }
      document.getElementById("response")!.textContent = model.donation_centers
    } catch (error) {
      document.getElementById("response")!.textContent = JSON.stringify(result) //model.donation_centers
    }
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
    <div>
      <main>
        <Link href="/" className="button" style={{padding: "14px"}}>
          Back To Main
        </Link>
        <h1>Donor Dashboard</h1>
        <p>Donation Centers</p>
        <button className="paginateDown" onClick={() => listDonationCenters(-1)}>last page</button>&nbsp;
        <button id="page" className="button" onClick={() => listDonationCenters(0)}>Page 0</button>&nbsp;
        <button className="paginateUp" onClick={() => listDonationCenters(1)}>next page</button>
        <pre id="response">list will show here</pre>
      </main>
    </div>
  );
}
