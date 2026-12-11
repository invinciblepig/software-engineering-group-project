"use client"
import Image from "next/image"
// import styles from "./page.module.css"
import Link from "next/link"
import { useEffect, useState, useRef } from "react"
import { Model, DonationCenter, Item, ItemDonated } from './model'
import React from 'react'
import { useRouter } from 'next/navigation'
import jsPDF from 'jspdf'
import { generatePDF } from "./pdf.jsx"

export default function prepareBox() {
    const [model, setModel] = React.useState(new Model())
    const [donationCenter, setdonationCenter] = useState<DonationCenter | null>(null)
    const [redraw, setRedraw] = React.useState(0)
    const hasFetched = useRef(false)
    const router = useRouter()
    const [completedBox, setcompletedBox] = useState(false)

    useEffect(() => {
        // useEffect runs twice for some reason so hasFetched is used to make sure it runs once only
        if (hasFetched.current) return
        hasFetched.current = true

        const payload = sessionStorage.getItem('prepareBoxPayload')

        if (payload) {
            setdonationCenter(JSON.parse(payload))
            sessionStorage.removeItem('prepareBoxPayload')
        } else {
            router.replace('/donorDashboard')
        }
        getCategoryItem()
    }, [])


    const getCategoryItem = async () => {
        let val = await getCategoryItemResponse()
        let result = await val.json()
        try {
            let body = JSON.parse(result.body)
            for (const c of body) {
                model.categoryItems.push(new Item(
                    c.itemID, 
                    c.name, 
                    c.lowDollar, 
                    c.lowCent, 
                    c.highDollar, 
                    c.highCent, 
                    c.catName
                ))
            }
            if (model.categoryItems.length == 0) {
                document.getElementById("error")!.textContent = "No more donation centers to list"
            } else {
                document.getElementById("error")!.textContent = ""
            }
            setRedraw(redraw + 1)
        } catch (error) {
            document.getElementById("error")!.textContent = JSON.stringify(model)
        }
    }

    const getCategoryItemResponse = async () => {
        return fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/getCategoryItems",
        {
            method: "POST"
        }).then((response) => response)
    }

    function addItem(i: Item) {
        model.box.push(new ItemDonated(i, 0, 0, model.box))
        setRedraw(redraw + 1)
    }

    function removeItem(i: ItemDonated) {
        model.box = model.box.filter(boxItem => boxItem.itemBoxID !== i.itemBoxID)
        for (let i = 0; i < model.box.length; i++) {
            
        }

        setRedraw(redraw + 1)
    }

    const formatPrice = (dollar: number, cent: number) => {
        return `$${dollar}.${String(cent).padStart(2, "0")}`
    }

    function DisplayList() {
        return (
            model.categoryItems.map(c => 
                <div key={c.itemID}>
                    <hr/>
                    <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
                    <h3>{c.name}</h3>
                    <p>Low Price: {formatPrice(c.lowDollar, c.lowCent)}</p>
                    <p>High Price: {formatPrice(c.highDollar, c.highCent)}</p>
                    <p>Category: {c.catName}</p>
                    <button className="donate" onClick={() => addItem(c)}>Add Item</button>
                    </div>
                </div>
            )
        )
    }

    function DisplayBox() {
        return(
            model.box.map(c =>
                <div key={c.itemBoxID}>
                    <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
                    <h3>{c.item.name}</h3>
                    <p>Low Price: {formatPrice(c.item.lowDollar, c.item.lowCent)}</p>
                    <p>High Price: {formatPrice(c.item.highDollar, c.item.highCent)}</p>
                    <p>Category: {c.item.catName}</p>
                    <div>
                        <p>Donation Price: </p>
                        <input
                            id={c.itemBoxID + "price"}
                            type="number"
                            min={c.item.lowDollar + (c.item.lowCent/100)}
                            max={c.item.highDollar + (c.item.highCent/100)}
                            step="0.01"
                            required
                            value={c.inputPrice}
                            onChange={(e) => {
                                c.inputPrice = e.target.value
                                const val = parseFloat(e.target.value) || 0
                                c.priceDollar = Math.floor(val)
                                c.priceCent = Math.round((val - c.priceDollar) * 100)
                                setRedraw(redraw + 1)
                            }}
                            placeholder="Enter Price..."
                        />
                    </div>
                    <button className="donate" onClick={() => removeItem(c)}>Remove</button>
                    </div>
                </div>
            )
        )
    }

    const addInventoryItemResponse = async () => {
        if (donationCenter !== null) {
            const payload = {
                dcID: donationCenter.dcid,
                box: model.box
            }
            // console.log(JSON.stringify(payload))
            return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/addinvitem",
            {
                method: "POST",
                body: JSON.stringify(payload)
            }).then((response) => response)
        }
    }

    const handleCompleteBox = async (e: React.FormEvent<HTMLFormElement>) => {
        // Prevent the browser from reloading the page
        e.preventDefault()
        let val = await addInventoryItemResponse()
        let result = await val.json()
        console.log(result)

        if (donationCenter !== null) {
            const data = {
                donationCenterName: donationCenter.name,
                box: model.box
            }
        await generatePDF(data)
        }
        setcompletedBox(true)
    }
    if (completedBox) {
        return (
            <div>
                <Link href="/" className="button">Back to Main Page</Link>
                <div>Thank you for your donation!</div>
            </div>
        )
    }
    return (
    <main>
        <style>
        .container {` { display: flex; } `}
        .container div {` {width: 50%;} `}
        </style>
        <Link href="/donorDashboard" className="button">
            Back
        </Link>
        <h1>Prepare Box</h1>
        <div>
            {donationCenter? <pre>{JSON.stringify(donationCenter.name, null, 2)}</pre> : <p>No Donation Center Selected</p>}
        </div>
        <div>
            <p>Address:</p>
            {donationCenter? <pre>{JSON.stringify(donationCenter.addr, null, 2)}</pre> : <p>No Donation Center Selected</p>}
        </div>
        <div className="container">
            <div>
                <h1>Items</h1>
                {DisplayList()}
            </div>
            <div>
                <form onSubmit={handleCompleteBox}>
                    <h1>Donation Box</h1>
                    {DisplayBox()}
                    <button type="submit">Complete Box Donation</button>
                </form>
            </div>
        </div>
        <p id="error"></p>
    </main>
  );
}