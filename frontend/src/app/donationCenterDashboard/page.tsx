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
  const [availableItems, setAvailableItems] = useState<any[]>([]);
  const [selectedItemID, setSelectedItemID] = useState("");
  const [inventoryPage, setInventoryPage] = useState(0);

  //Pagination Variables
  const itemsPerPage = 5;
  const startIndex = inventoryPage * itemsPerPage;
  const displayedInventory = inventory.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const totalPages = Math.ceil(inventory.length / itemsPerPage);
  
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
          "https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/showDonationCenterDashboard",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
          }
        );

        const data = await response.json();

        const items = typeof data.body === "string"
          ? JSON.parse(data.body)
          : data.body ?? data;

        setInventory(items.inventory ?? []);
        setWishlist(items.wishlist ?? []);
        setAvailableItems(items.availableItems ?? []);
        setCategories(
          (items.categories ?? []).map((category: any) => category.name)
        );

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
    if (selectedItemID === "") {
      alert("Please select an item.");
      return;
    }

    try {
      const response = await fetch(
        "https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/addWishlistItem",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            itemID: Number(selectedItemID),
            DCID: donationCenterID
          })
        }
      );

      const result = await response.json();
      console.log("Add wishlist response:", result);

      if (response.ok) {
        const selectedItem = availableItems.find(
          item => Number(item.itemID) === Number(selectedItemID)
        );

        if (selectedItem) {
          setWishlist(prev => [...prev, selectedItem]);
        }

        setSelectedItemID("");
      } else {
        alert(result.message ?? "Could not add item to wishlist.");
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
            <p>Price</p>
            <p>Category</p>
          </div>

          {displayedInventory.map((item, index) => (
            <div key={index} style={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              backgroundColor: "#a09d9d",
              padding: "10px",
              marginBottom: "10px"
              }}>
              <b>{item.name}</b>

              <b>
                ${Number(item.priceDollar).toFixed(0)}.{String(item.priceCent).padStart(2, "0")}
              </b>

              <b>{item.catName}</b>

            </div>
          ))}
          <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "20px",
              marginTop: "20px"
            }}>

            <button
              onClick={() => setInventoryPage(inventoryPage - 1)}
              disabled={inventoryPage === 0}
            >
            Previous
            </button>

            <b>
              Page {inventoryPage + 1} of {Math.max(totalPages, 1)}
            </b>

          <button
            onClick={() => setInventoryPage(inventoryPage + 1)}
            disabled={inventoryPage >= totalPages - 1}
          >
          Next
          </button>

          </div>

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

          {/* ITEM DROPDOWN */}
          <select
            style={{ width: "150px" }}
            value={selectedItemID}
            onChange={e => setSelectedItemID(e.target.value)}
          >
            <option value="">Select Item</option>
      
            {availableItems
              .filter(item =>
                !wishlist.some(wish =>
                  Number(wish.itemID) === Number(item.itemID)
                )
              )
              .map(item => (
                <option key={item.itemID} value={item.itemID}>
                  {item.name}
                </option>
            ))}
          </select>

          {/* AUTOMATIC ITEM INFORMATION */}
          {(() => {
            const selectedItem = availableItems.find(
              item => Number(item.itemID) === Number(selectedItemID)
            );

            return selectedItemID !== "" && selectedItem ? (
              <>
              <b>
                ${Number(selectedItem.lowDollar).toFixed(0)}.
                {String(selectedItem.lowCent).padStart(2, "0")}
              </b>

              <b>
                ${Number(selectedItem.highDollar).toFixed(0)}.
                {String(selectedItem.highCent).padStart(2, "0")}
              </b>

              <b>{selectedItem.catName}</b>
              </>
            ) : (
              <>
                <b>Low Price</b>
                <b>High Price</b>
                <b>Category</b>
              </>
            );
          })()}

          <button onClick={addWishlistItem}>
            Add
          </button>

        </div>

      </div>

    </div>

  </main>
);}