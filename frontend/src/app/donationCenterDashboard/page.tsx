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
  const [wishlist, setWishlist] = useState<any[]>(["", "", ""]);
  const [username, setUsername] = useState("")
  let localToken = ""
  
  // cognito version

  // calling show organization dashboard to recieve info
  useEffect(() => {
    const getInventory = async () => {
      try {
        const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showDonationCenterDashboard", {
          method: "POST"
        });
        const data = await response.json();

        const items = typeof data.body === "string"
          ? JSON.parse(data.body)
          : data.body ?? data;

        setInventory(items);
        console.log("This is inventory:" + inventory)
      } catch (error) {
        console.log("meow")
        console.log(error);
      }
    };

    getInventory();
    setRedraw(redraw + 1)
  }, []);

  // Add wishlist row
  const addItem = () => {
    setWishlist([...wishlist, ""]);
  };

  // Remove wishlist row
  const removeItem = (index: number) => {
    setWishlist(wishlist.filter((_, i) => i !== index));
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

            <button className="button" onClick={addItem}>
              Make New Item
            </button>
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

          {wishlist.map((selected, index) => {
            const item = inventory.find(
              i => String(i.itemID) === selected
            );

            return (
              <div key={index} style={{
                display: "flex",
                gap: "5px",
                alignItems: "center",
                backgroundColor: "#a09d9d",
                padding: "10px",
                marginBottom: "10px"
              }}>
                
                <input id="wishlistItemName" type="string" placeholder="enter name" />
                <select
                  value={selected}
                  onChange={e => {
                    let updated = [...wishlist];
                    updated[index] = e.target.value;
                    setWishlist(updated);
                  }}
                  style={{ width: "32%", padding: "10px" }}
                >
                  <option value="">Select Item...</option>
                  {inventory.map(i => (
                    <option key={i.itemID} value={i.itemID}>
                      {i.itemName}
                    </option>
                  ))}
                </select>

                <b style={{ width: "20%", textAlign: "center" }}>
                  ${item?.lowPrice ?? "0.00"}
                </b>

                <b style={{ width: "20%", textAlign: "center" }}>
                  ${item?.highPrice ?? "0.00"}
                </b>

                <b style={{ width: "20%", textAlign: "center" }}>
                  {item?.category ?? "N/A"}
                </b>

                <button onClick={() => removeItem(index)}>
                  X
                </button>

              </div>
            );
          })}

        </div>

      </div>

    </main>
  );
}