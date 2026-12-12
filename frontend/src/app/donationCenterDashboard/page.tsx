'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchAuthSession } from "aws-amplify/auth";
import { willConsumerServerCache } from "next/dist/server/app-render/work-unit-async-storage.external";

export default function donationCenterDashboard() {
  const [redraw, setRedraw] = React.useState(0)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const router = useRouter()
  const [inventory, setInventory] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [username, setUsername] = useState("")
  const [donationCenterID, setDonationCenterID] = useState<number | null>(null)
  const [localToken, setLocalToken] = useState("")
  
  const [newItem, setNewItem] = useState({
    name: "",
    lowDollar: "",
    lowCent: "",
    highDollar: "",
    highCent: "",
    catName: ""
  });
  
  
  useEffect(() => {
    checkSession()
    let payload = { "DCID" : donationCenterID, "token" : localToken }
  }, [router])

  // calling show organization dashboard to recieve info
  useEffect(() => {
    const getInventory = async (id: number) => {
      let payload = { "DCID" : id }

      try {
        
        const response = await fetch(
          "https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showDonationCenterDashboard",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
          }
        );

        const data = await response.json();
        console.log("FULL API RESPONSE:", data);
        console.log("Full API response:", data);

        const items = typeof data.body === "string"
          ? JSON.parse(data.body)
         : data.body ?? data;

          console.log("Parsed response:", items);
          console.log("Inventory:", items.inventory);
          console.log("Wishlist:", items.wishlist);

        console.log("PARSED ITEMS:", items);

        setInventory(items.inventory ?? []);
        setWishlist(items.wishlist ?? []);
        setCategories((items.categories ?? []).map((category: any) => category.name));

      } catch (error) {
        console.log("ERROR GETTING INVENTORY:", error);
      }
    };

    if (donationCenterID !== null) {
      getInventory(donationCenterID);
    } else {
      setIsCheckingAuth(true)
    }
  }, [donationCenterID]);

  const addWishlistItem = async () => {
    try {
      const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addWishlistItem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...newItem,
          DCID: 21
        })
      });

      const result = await response.json();
      console.log("Add wishlist response:", result);

      if (response.ok) {
        setWishlist([...wishlist, {
          ...newItem,
          itemID: result.itemID
        }]);

        setNewItem({
          name: "",
          lowDollar: "",
          lowCent: "",
          highDollar: "",
          highCent: "",
          catName: ""
        });
      }
    } catch (error) {
      console.log("Error adding wishlist item:", error);
    }
  };
  
const checkSession = async () => {
    try {
        const token = JSON.parse(localStorage.getItem('authToken')!)
        if (token !== null) {
            setLocalToken(token)

            let val = await checkTokenResponse(token)
            let result = await val.json()

            if (result.statusCode === 200) {
                setUsername(result.body.username)
                setDonationCenterID(result.body.dcID)
                setIsCheckingAuth(false)

            } else {
                localStorage.removeItem('authToken')
                router.replace('/donationCenterLogin')
            }
        } else {
            router.replace('/donationCenterLogin')
        }
    } catch (error) {
        router.replace('/donationCenterLogin')
    }
}

    const logout = async () => {
        await localStorage.removeItem('authToken')
        setIsCheckingAuth(true)
        checkSession()
    }

  const removeDonationCenter = async (id: number, username: string) => {
    let val2 = await removeResponse(id)
    let result = await val2.json()

    if (id == undefined) {
      // document.getElementById("response")!.textContent = "Donation center \"" + username + "\" does not exist"
      document.getElementById("response")!.textContent = "Invalid Username"
    } else {
      document.getElementById("response")!.textContent = "Successfully removed donation center #" + id + ": "  + username
      logout()
    }
  }

  const removeResponse = async (id:number) => {
    let payload = { "DCID" : id, "token" : localToken }

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/removedc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  const removeWishlistItem = async (id: number, wli: string) => {
    let val2 = await removeWLIResponse(id,wli)
    let result = await val2.json()

    if (id == undefined) {
      // document.getElementById("response")!.textContent = "Donation center \"" + username + "\" does not exist"
      document.getElementById("response")!.textContent = "Invalid Username"
    } else {
      document.getElementById("response")!.textContent = "Successfully removed wishlist item"
    }

    window.location.reload()
  }

  const removeWLIResponse = async (id:number, wli:string) => {
    let payload = { "dcID" : id, "wishlistItem" : wli, "token" : localToken }

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/removewli",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }
  
  const checkTokenResponse = (token: String) => {
    let payload = { "token" : token }

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/checkToken",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  if (isCheckingAuth) {
    return <div>Loading dashboard...</div>
  }

  return (
    <main style={{ padding: "17px" }}>

      {/* HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>

        <Link href="/" className="button" style={{ padding: "14px" }}>
          Back To Donor Page
        </Link>

        <button 
          type="button" 
          onClick={logout} 
          >
          Log Out
        </button>

        <h1 style={{ fontSize: "52px", fontWeight: "400" }}>
          Donation Center Dashboard
        </h1>

        <h2>
          Logged in As: {username}
        </h2>
        
        <button className="button" onClick={async () => removeDonationCenter(
          donationCenterID!,
          username
        )}>Remove Donation Center</button></div>

      <p id="response"></p>

      <br /><br /><br />

      {/* TWO RECTANGLES */}
      <div style={{
        display: "flex",
        gap: "20px"
      }}>

        {/* INVENTORY */}
        <div style={{
          backgroundColor: "#a09d9d",
          width: "50%",
          minHeight: "550px",
          padding: "20px"
          }}>

          <h1 style={{ textAlign: "center" }}>
            Item Inventory
          </h1>

          <div style={{
            display: "flex",
            justifyContent: "space-around"
          }}>
            <p>Item</p>
            <p>Low</p>
            <p>High</p>
            <p>Category</p>
            <p>#</p>
          </div>

          {inventory.map((item, index) => (
            <div key={index} style={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              backgroundColor: "#a09d9d",
              padding: "10px",
              marginBottom: "10px"
            }}>
            <b>{item.name}</b>

            <b>${Number(item.lowDollar).toFixed(0)}.{String(item.lowCent).padStart(2, "0")}</b>

            <b>${Number(item.highDollar).toFixed(0)}.{String(item.highCent).padStart(2, "0")}</b>

            <b>{item.catName}</b>

            <b>{item.itemID}</b>
            </div>
          ))}

        </div>

        {/* WISHLIST */}
        <div style={{
          backgroundColor: "#a09d9d",
          width: "50%",
          minHeight: "550px",
          padding: "20px"
        }}>

          <div style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center"
          }}>
            <h1>Wishlist</h1>
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-around"
          }}>
            <p>Item</p>
            <p>Low Price</p>
            <p>High Price</p>
            <p>Category</p>
          </div>

          {wishlist.map((item, index) => {
            return (
              <div key={index} style={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              backgroundColor: "#a09d9d",
              padding: "10px",
              marginBottom: "10px"
            }}>

              <b style={{ width: "25%", textAlign: "center" }}>
                {item.name}
              </b>

              <b style={{ width: "20%", textAlign: "center" }}>
                ${Number(item.lowDollar).toFixed(0)}.{String(item.lowCent).padStart(2, "0")}
              </b>

              <b style={{ width: "20%", textAlign: "center" }}>
                ${Number(item.highDollar).toFixed(0)}.{String(item.highCent).padStart(2, "0")}
              </b>

              <b style={{ width: "20%", textAlign: "center" }}>
                {item.catName ?? "N/A"}
              </b>

              <button id="removeWLI" onClick={() => removeWishlistItem(donationCenterID != null ? donationCenterID : -1, item.name)}>remove</button>

            </div>
          );
        })}

        <div style={{
          display: "flex",
          gap: "15px",
          alignItems: "center",
          padding: "20px",
          marginBottom: "10px"
        }}>

          <input
            placeholder="Item Name"
            style={{ width: "120px" }}
            value={newItem.name}
            onChange={e => setNewItem({...newItem, name: e.target.value})}
          />

          <input
            placeholder="Low $"
            style={{ width: "50px" }}
            type="number"
            value={newItem.lowDollar}
            onChange={e => setNewItem({...newItem, lowDollar: e.target.value})}
          />

          <input
            placeholder="Low ¢"
            style={{ width: "50px" }}
            type="number"
            value={newItem.lowCent}
            onChange={e => setNewItem({...newItem, lowCent: e.target.value})}
          />

          <input
            placeholder="High $"
            style={{ width: "50px" }}
            type="number"
            value={newItem.highDollar}
            onChange={e => setNewItem({...newItem, highDollar: e.target.value})}
          />

          <input
            placeholder="High ¢"
            style={{ width: "50px" }}
            type="number"
            value={newItem.highCent}
            onChange={e => setNewItem({...newItem, highCent: e.target.value})}
          />

          <select
            style={{ width: "120px" }}
            value={newItem.catName}
            onChange={e => setNewItem({...newItem, catName: e.target.value})}
          >
          <option value="">Select Category</option>

            {categories.map((category, index) => (
            <option key={index} value={category}>
              {category}
            </option>
            ))}
          </select>

          <button onClick={addWishlistItem}>
            Add
          </button>

        </div>
      </div>

    </div>

  </main>
);}