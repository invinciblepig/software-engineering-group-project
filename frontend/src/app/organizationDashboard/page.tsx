'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { fetchAuthSession, signOut } from "aws-amplify/auth";
import { invalidateSegmentCacheEntries } from "next/dist/client/components/segment-cache/cache";
import { ProviderUserIdentifierType$ } from "@aws-sdk/client-cognito-identity-provider";
import { Model, DonationCenter } from './model'
import Papa from 'papaparse'

interface CategoryItem {
    itemID: number;
    name: string;
    lowDollar: number;
    lowCent: number;
    highDollar: number;
    highCent: number;
    catName: string
}

export default function organizationDashboard() {
    const [cat, setCats] = React.useState([])
    const [isCheckingAuth, setIsCheckingAuth] = useState(true)
    const router = useRouter()
    //listLocations
    const [model, setModel] = React.useState(new Model())
    const [redraw, setRedraw] = React.useState(0)

    const checkSession = async () => {
        try {
        const session = await fetchAuthSession()
        const isLoggedIn = Boolean(session.tokens?.accessToken)

        if (!isLoggedIn) {
            router.replace('/loginOrganization')
        } else {
            setIsCheckingAuth(false)
        }

        } catch (error) {
        console.error('Error fetching auth session:' + error)
        router.replace('/loginOrganization')
        }
    }

    useEffect(() => {
    checkSession()
    }, [router])

    const logout = async () => {
        await signOut()
        await signOut({ global: true })
        setIsCheckingAuth(true)
        checkSession()
    }
    const [savedCategoryItems, setSavedCategoryItems] = React.useState([])
    const [newCategoryItems, setNewCategoryItems] = React.useState([
        {
            "id": crypto.randomUUID(),
            "name": "",
            "minimumPrice": "",
            "maximumPrice": ""
        }
    ])

    const updateCategoryItem = (id, field, newVal) => {
        setNewCategoryItems(prevItems =>
            prevItems.map(item => {
                if (item.id === id) {
                    return { ...item, [field]: newVal }
                } else {
                    return item
                }
            }
            )
        )
    }

    const addCategory = async (formData) => {
        const categoryName = formData.get("catName")
        let payload = { "name": categoryName }
        const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/addCategory",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }).then((response) => response)
        setCats(prevCats => [
            ...prevCats,
            { "name": categoryName }]
        )
    }

    const removeCategory = async (categoryName) => {

        let payload = { "name": categoryName }
        const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/removeCategory",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }).then((response) => response)
        setCats(prevCats =>
            prevCats.filter(cat => cat.name != categoryName)
        )
    }

    const categories = async () => {
        try {
            const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/getCategories",
                { "method": "POST" }
            )
            let result = await response.json()
            console.log(JSON.parse(result.body))
            setCats(JSON.parse(result.body))
        } catch (error) {
            console.log(error)
        }
    }

    const categoryItems = async () => {
        try {
            const response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/getCategoryItems",
                { "method": "POST" }
            )
            let result = await response.json()
            console.log(JSON.parse(result.body))
            setSavedCategoryItems(JSON.parse(result.body))
        } catch (error) {
            console.log(error)
        }
    }

    const addCategoryItem = (categoryItem?) => {
        setNewCategoryItems(prevItems => {
            
            if(categoryItem) {
               return [
                ...prevItems,
                {
                    "id": crypto.randomUUID(),
                    "name": categoryItem.name,
                    "minimumPrice": categoryItem.minimumPrice,
                    "maximumPrice": categoryItem.maximumPrice
                }]
            } 
            
             return [
            ...prevItems,
            {
                "id": crypto.randomUUID(),
                "name": "",
                "minimumPrice": "",
                "maximumPrice": ""
            }]
    })

    }

    const removeCategoryItemFromUpload = (id) => {
        setNewCategoryItems(prevItems =>
            prevItems.filter(item => item.id != id)
        )
    }

    const editCategoryItem = (catItemToEdit, newCatItem) => {
        let payload = { "catItem": catItemToEdit, "newCatItem": newCatItem }
        const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/editCategoryItems",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }).then((response) => response)
        console.log(catItemToEdit)
        console.log(newCatItem)
        console.log(response)
        savedCategoryItems
        setSavedCategoryItems(prevCatItems =>
            prevCatItems.map(catItem => {
                if (catItem.itemID == catItemToEdit.itemID) {
                    return newCatItem
                }
                return catItem
            }))
    }

    const removeCategoryItem = (itemID) => {
        let payload = { "itemID": itemID }
        const response = fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/showOrganizationDashboard/removeCategoryItem",
            {
                method: "POST",
                body: JSON.stringify(payload),
            }).then((response) => response)
        setSavedCategoryItems(prevCatItems =>
            prevCatItems.filter(catItem => catItem.itemID != itemID)
        )
    }

    const testSubmitFunction = async (formData) => {
        let categoryName = formData.get("categorySelect")
        console.log("Category Name is: " + categoryName)
        let payload = {
            "items": newCategoryItems.map(item => {
                let highPrice = parseFloat(item.maximumPrice)
                let lowPrice = parseFloat(item.minimumPrice)

                return {
                    name: item.name,
                    lowDollar: Math.trunc(lowPrice),
                    lowCent: Math.round((lowPrice % 1) * 100),
                    highDollar: Math.trunc(highPrice),
                    highCent: Math.round((highPrice % 1) * 100),
                    catName: categoryName
                };
            })
        }
        let response = await fetch("https://q1e9cnouzd.execute-api.us-east-2.amazonaws.com/inital/uploadCategoryItems",
            {
                "method": "POST",
                "body": JSON.stringify(payload)
            }
        )
        if (response.ok) {
            let result = await response.json()
            console.log(JSON.parse(result.body))
            console.log("it's ok")
            setSavedCategoryItems((prevItems) => [...prevItems, ...JSON.parse(result.body)])
            setNewCategoryItems([]);

        } else {
            console.log('Erm what the scallop: ' + response.status)
        }
    }

    /**
     * Pagination for donation centers
     * @param paginate if -1, reduce page number, if 1, increase page number, if 0, stay the same
     */
    const listDonationCenters = async (paginate: number) => {
        if (paginate == -1 && model.current_page != 0) {
            model.current_page--
        } else if (paginate == 1 && model.donation_centers.length > 0) {
            model.current_page++
        }
        document.getElementById("page")!.textContent = "Page " + model.current_page

        let val = await listResponse(model.current_page * model.page_length + 1, model.current_page * model.page_length + model.page_length)
        let result = await val.json()
        model.donation_centers = []
        try {
            for (const c of result.body.DonationCenters) {
                model.donation_centers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
            }
            if (model.donation_centers.length == 0) {
                document.getElementById("error")!.textContent = "No more donation centers to list"
            } else {
                document.getElementById("error")!.textContent = ""
            }
        } catch (error) {
            document.getElementById("error")!.textContent = JSON.stringify(result)
        }

        setRedraw(redraw + 1)
    }
    
    const uploadFromFile = (event) => {
        let uploadedFile = event.target.files[0]
        Papa.parse(uploadedFile, {
            complete: (result) => {
                for(const row of result.data) {
                    addCategoryItem(row)
                }
            },
            header: true,
            skipEmptyLines: true
        })
    }

    const listResponse = async (start:number, end:number) => {
    let payload = {"startEntry": start, "endEntry": end}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/listdc",
        {
        method: "POST",
        body: JSON.stringify(payload)
        }).then((response) => response)
    }


    function CategoryItemRow({ catItem }) {
        const [isInputActive, setIsInputActive] = React.useState(false);
        const [currentCategoryItemEdit, setCurrentCategoryEdit] = React.useState(catItem)

        const updateCategoryItemEdit = (field, change: string) => {
            if (field == "minimumPrice") {
                let lowDollar = parseInt(change)
                let lowCent = (parseFloat(change) % 1) * 100

                setCurrentCategoryEdit((prevEdit) => ({
                    ...prevEdit,
                    lowDollar: lowDollar,
                    lowCent: lowCent
                }))

            } else if (field == "maximumPrice") {

                let highDollar = parseInt(change)
                let highCent = (parseFloat(change) % 1) * 100

                setCurrentCategoryEdit((prevEdit) => ({
                    ...prevEdit,
                    highDollar: highDollar,
                    highCent: highCent
                }))


            } else {
                setCurrentCategoryEdit((prevEdit) => ({
                    ...prevEdit,
                    [field]: change
                }))
            }


        }

        const cancelEdit = () => {
            setIsInputActive(false)
            setCurrentCategoryEdit(catItem)
        }
        return (
            <tr>
                <td><p className={styles[`test-input--${!isInputActive ? "active" : "hidden"}`]} style={{ textOverflow: 'ellipsis', whiteSpace: 'noWrap', overflow: 'hidden', width: '150px' }}>{catItem.name}</p>
                    <span><input type="text" min="0.00" step="0.01" className={styles[`test-input--${isInputActive ? "active" : "hidden"}`]} value={currentCategoryItemEdit.name} onChange={(e) => updateCategoryItemEdit("name", e.target.value)}></input></span>
                </td>
                <td><span className={styles[`test-input--${!isInputActive ? "active" : "hidden"}`]}>${(currentCategoryItemEdit.lowDollar + (currentCategoryItemEdit.lowCent / 100)).toFixed(2)}</span>
                    <span><input type="number" min="0.00" step="0.01" value={(currentCategoryItemEdit.lowDollar + (currentCategoryItemEdit.lowCent / 100))} className={styles[`test-input--${isInputActive ? "active" : "hidden"}`]} onChange={(e) => updateCategoryItemEdit("minimumPrice", e.target.value)} onKeyDown={(event) => {if(event.key === 'e' || event.key === 'E') event.preventDefault()}} ></input></span>
                </td>
                <td><span className={styles[`test-input--${!isInputActive ? "active" : "hidden"}`]}>${(catItem.highDollar + (catItem.highCent / 100)).toFixed(2)}</span>
                    <span><input type="number" min="0.00" step="0.01" value={(currentCategoryItemEdit.highDollar + (currentCategoryItemEdit.highCent / 100))} className={styles[`test-input--${isInputActive ? "active" : "hidden"}`]} onChange={(e) => updateCategoryItemEdit("maximumPrice", e.target.value)} onKeyDown={(event) => {if(event.key === 'e' || event.key === 'E') event.preventDefault()}}></input></span>
                </td>
                <td><div>
                    {!isInputActive && <button type="button" onClick={() => setIsInputActive(true)} >&#9998;</button>}
                    {!isInputActive && <button type="button" onClick={() => removeCategoryItem(catItem.itemID)}>&#128465;</button>}
                    {isInputActive && <button type="submit" formAction={() => editCategoryItem(catItem, currentCategoryItemEdit)}>&#10003;</button>}
                    {isInputActive && <button type="button" onClick={() => cancelEdit()}>&#88;</button>}
                </div></td>
            </tr>
        )
    }

    function DisplayList() {
      return (
        model.donation_centers.map(c => 
          <div key={c.dcid}>
            <hr/>
            <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
              <h3>{c.name}</h3>
              <p>unique dcID: {c.dcid}</p>
              <p>address: {c.addr}</p>
              <p>lat: {c.lat}, long: {c.long}</p>
            </div>
          </div>
        )
      )
    }


    React.useEffect(() => { categories(); }, []);
    React.useEffect(() => { categoryItems(); }, []);

    if (isCheckingAuth) {
        return <div className={styles.loadingScreen}>Loading dashboard...</div>
    }

    return (

        <div className={styles.page}>

            <Link href="/" className="button">
                Back To Main
            </Link>
            <Link href="/changePassword" className="button">
                Change Password
        </Link>
        <button 
        type="button" 
        onClick={logout} 
        >
        Log Out
        </button>
            <main className={styles.main}>
                <h1>Organization  Dashboard</h1>
                <div id="catItemsUpload" className={styles.catItemsUpload}>
                    <form action={testSubmitFunction}>
                        <label>Upload from file:</label><input type="file" accept=".csv" onChange={uploadFromFile}></input>
                         <button id="newCatItem" type="button" onClick={() => addCategoryItem()} formNoValidate>Make New Category Item</button>
                        <button type="submit">Upload Item(s)</button>
                        <label>Category: </label>
                        <select name="categorySelect" required>
                            <option value="" disabled selected>Choose Category</option>
                            {
                                cat.map(category =>
                                    <option name={category.name}>{category.name}</option>
                                )
                            }
                        </select>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Low Price</th>
                                    <th>High Price</th>
                                    <th className = {styles.actionCol}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    newCategoryItems.map(item => (
                                        <tr key={item.id}>
                                            <td><input id="catItemName" type="text" placeholder="category item name" value={item.name} required onChange={e => updateCategoryItem(item.id, "name", e.target.value)} /></td>
                                            <td><input id="catItemMin" type="number" min="0.00" step="0.01" placeholder="minimum price" value={item.minimumPrice} required onChange={e => updateCategoryItem(item.id, "minimumPrice", e.target.value)} onKeyDown={(event) => {if(event.key === 'e' || event.key === 'E') event.preventDefault()}} /></td>
                                            <td><input id="catItemMax" type="number" min="0.00" step="0.01" placeholder="maximum price" value={item.maximumPrice} required onChange={e => updateCategoryItem(item.id, "maximumPrice", e.target.value)} onKeyDown={(event) => {if(event.key === 'e' || event.key === 'E') event.preventDefault()}}/></td>
                                            <td>
                                                <button type="button" onClick={() => removeCategoryItemFromUpload(item.id)}>&#128465;</button>
                                            </td>
                                        </tr>
                                    ))
                                }

                            </tbody>
                        </table>
                    </form>
                </div>
                <form>
                    <label><b>Category Name: </b></label><input name="catName" minLength="1" type="text" required /><button className="button" id="addCatButton" type="submit" formAction={addCategory} >Add Category</button>
                </form>
                            
                {
                    cat.map(category =>

                        <div className={styles.categorydiv} id={`${category}div`}>
                            <div className={styles.categorydivheader}>
                                <p id={category}>{category.name}</p>
                                <button type="button" onClick={() => removeCategory(category.name)}>X</button>
                            </div>
                            <div className={styles.categorytable}>
                                <form>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Cat. Item Name</th>
                                            <th>Min Price</th>
                                            <th>Max Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {savedCategoryItems.filter(cat => cat.catName == category.name).map(catItem => (
                                            <CategoryItemRow catItem={catItem} />
                                        ))}
                                    </tbody>
                                </table>
                                </form>
                            </div>
                        </div>
                    )
                }
                <p id="categories"></p>
                {/* list locations */}
                <div className={styles.categorydiv}>
                    <div style={{width:"100%"}}>
                        <br/>
                        <h2 id="listTitle" style={{justifyContent:"center",alignItems:"center",display:"flex"}}>Donation Centers</h2>
                        <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
                            <button className="paginateDown" onClick={() => listDonationCenters(-1)}>←</button>&nbsp;
                            <button id="page" className="button" onClick={() => listDonationCenters(0)}>Page 0</button>&nbsp;
                            <button className="paginateUp" onClick={() => listDonationCenters(1)}>→</button>
                        </div>
                        <br/>
                        <DisplayList/>
                        <p id="error"></p>
                    </div>
                </div>
            </main>
        </div>
    );
}