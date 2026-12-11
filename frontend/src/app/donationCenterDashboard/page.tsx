'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchAuthSession } from "aws-amplify/auth";

export default function donationCenterDashboard() {
  const [redraw, setRedraw] = React.useState(0)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const router = useRouter()
  const [inventory, setInventory] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [username, setUsername] = useState("")
  
  const [newItem, setNewItem] = useState({
    name: "",
    lowDollar: "",
    lowCent: "",
    highDollar: "",
    highCent: "",
    catName: ""
  });
  let localToken = ""
  
  // cognito version

  // calling show organization dashboard to recieve info
  useEffect(() => {
    const getInventory = async () => {
      try {
        
        const response = await fetch(
          "https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showDonationCenterDashboard",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({})
            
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

    getInventory();
  }, []);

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
  
  const checkSession = async () => {
    try {
      localToken = localStorage.getItem('authToken')!
      console.log(localToken)
      if (localToken !== null) {
        const isLoggedIn = await checkTokenResponse(localToken)
        console.log(isLoggedIn)
        if (isLoggedIn) {
          setIsCheckingAuth(false)
        }
      } else {
        router.replace('/donationCenterLogin')
      }

    } catch (error) {
      console.error('Error fetching auth session:' + error)
      router.replace('/donationCenterLogin')
    }
  }

  useEffect(() => {
  checkSession()
  }, [router])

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

  const checkTokenResponse = (token: String) => {
    let payload = { "token" : token }
    console.log(payload)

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

        <input
          type="text"
          placeholder="Donation Center Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        
        <button className="button" onClick={async () => removeDonationCenter(
          (await loginDonationCenter((document.getElementById("usernameInput") as HTMLInputElement).value)),
          (document.getElementById("usernameInput") as HTMLInputElement).value
        )}>Remove Donation Center</button>
        <p id="response">removed donation center will show here</p></div>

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