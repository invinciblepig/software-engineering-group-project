"use client"
import Image from "next/image"
// import styles from "./page.module.css"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Model, DonationCenter, Item } from './model'
import React from 'react'

export default function prepareBox() {
    const [model, setModel] = React.useState(new Model())
    const [donationCenter, setdonationCenter] = useState(null)
    const [redraw, setRedraw] = React.useState(0)

    useEffect(() => {
        const payload = sessionStorage.getItem('prepareBoxPayload')

        if (payload) {
            setdonationCenter(JSON.parse(payload))
            sessionStorage.removeItem('prepareBoxPayload')
        }
        getCategoryItem()
    }, [])


    const getCategoryItem = async () => {
        let val = await getCategoryItemResponse()
        let result = await val.json()
        try {
            let body = JSON.parse(result.body)
            for (const c of body) {
                model.categoryItems.push(new Item(c.itemID, c.name, c.lowDollar, c.lowCent, c.highDollar, c.highCent, c.catName))
            }
            console.log(model.categoryItems)
            if (model.categoryItems.length == 0) {
                document.getElementById("error")!.textContent = "No more donation centers to list"
            } else {
                document.getElementById("error")!.textContent = ""
            }
            setRedraw(redraw + 1)
        } catch (error) {
            document.getElementById("error")!.textContent = JSON.stringify(model) //+ JSON.stringify(result)
        }
    }

    const getCategoryItemResponse = async () => {

        return fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/getCategoryItems",
        {
            method: "POST"
        }).then((response) => response)
    }

    function DisplayList() {
        return (
            model.categoryItems.map(c => 
                <div key={c.itemID}>
                    <hr/>
                    <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
                    <h3>{c.name}</h3>
                    <p>Low Price: ${c.lowDollar}.{c.lowCent}</p>
                    <p>High Price: ${c.highDollar}.{c.highCent}</p>
                    <p>Category: {c.catName}</p>
                    <button className="donate" onClick={() => prepareBox(c)}>Add Item</button>
                    </div>
                </div>
            )
        )
    }

    return (
    <main>
        <h1>Prepare Box</h1>
        {donationCenter? <pre>{JSON.stringify(donationCenter, null, 2)}</pre> : <p>No data passed.</p>}
        <div>
            <DisplayList/>
        </div>
        <p id="error"></p>
    </main>
  );
}