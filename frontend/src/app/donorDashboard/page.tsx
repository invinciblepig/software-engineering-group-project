'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useEffect } from "react";
import { Model, DonationCenter } from './model'
import { useRouter } from 'next/navigation'

import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap, useMapEvent } from 'react-leaflet';
import "leaflet/dist/leaflet.css";

import { GeoSearchControl, MapBoxProvider, OpenStreetMapProvider } from 'leaflet-geosearch';
import 'leaflet-geosearch/assets/css/leaflet.css';

export default function donationCenterDashboard() {
  const [model, setModel] = React.useState(new Model())
  const [redraw, setRedraw] = React.useState(0)
  const router = useRouter()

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

    let allCenters = await mapResponse(0, 0, 360)
    let allCentersResult = await allCenters.json()
    model.donation_center_markers = []

    for (const c of allCentersResult.body.DonationCenters) {
      model.donation_center_markers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
    }

    model.use_list = 0
    document.getElementById("listTitle")!.textContent = "Donation Centers: All"

    setRedraw(redraw + 1)
  }

  const listResponse = async (start:number, end:number) => {
    let payload = {"startEntry": start, "endEntry": end}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/listdc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  const queryMap = async (q:string) => {
    const provider = new OpenStreetMapProvider();
    const center = await provider.search({ query: q });
    let val = await mapResponse(center[0].y, center[0].x, model.search_radius)
    let result = await val.json()

    model.donation_center_markers = []

    model.center_lat = center[0].y
    model.center_long = center[0].x
    model.zoom = 10

    for (const c of result.body.DonationCenters) {
      model.donation_center_markers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
    }

    model.use_list = 1
    document.getElementById("listTitle")!.textContent = "Donation Centers: Near \"" + q + "\""

    setRedraw(redraw+1)
  }

  const mapResponse = async (lat:number, long:number, rad:number) => {
    let payload = {"latitude": lat, "longitude": long, "radius": rad}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/mapdc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  const searchByWishlistItem = async (item:string) => {
    let val = await searchWishlistResponse(item)
    let result = await val.json()
    model.donation_centers_wishlists = []
    try {
      for (const c of result.body.DonationCenters) {
        model.donation_centers_wishlists.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
      }
      if (model.donation_centers_wishlists.length == 0) {
        document.getElementById("error")!.textContent = "No more donation centers to list"
      } else {
        document.getElementById("error")!.textContent = ""
      }
    } catch (error) {
      document.getElementById("error")!.textContent = JSON.stringify(result)
    }

    model.donation_center_markers = []

    for (const c of result.body.DonationCenters) {
      model.donation_center_markers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
    }

    model.use_list = 2
    document.getElementById("listTitle")!.textContent = "Donation Centers: Has \"" + item + "\" on wishlist"

    setRedraw(redraw + 1)
  }

  const searchWishlistResponse = async (item:string) => {
    let payload = {"wishlistItem": item}

    return fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/searchdc",
      {
        method: "POST",
        body: JSON.stringify(payload)
      }).then((response) => response)
  }

  function MapComponent() {
    return (
      <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
        <MapContainer id="map" center={[model.center_lat, model.center_long]} zoom={model.zoom} style={{ height: '500px', width: '70%', overflow: 'hidden', outline: 'solid'}}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {model.donation_center_markers.map(c => (
            <Marker key={c.name} position={[c.lat, c.long]}>
              <Popup>
                {c.name} <br /> {c.addr}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    )
  }

  function DisplayList() {
    if (model.use_list == 0) {
      return (
        model.donation_centers.map(c => 
          <div key={c.dcid}>
            <hr/>
            <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
              <h3>{c.name}</h3>
              <p>unique dcID: {c.dcid}</p>
              <p>address: {c.addr}</p>
              <p>lat: {c.lat}, long: {c.long}</p>
              <button className="donate" onClick={() => prepareBox(c)}>Donate Here</button>
            </div>
          </div>
        )
      )
    } else if (model.use_list == 1) {
      return (
        model.donation_center_markers.map(c => 
          <div key={c.dcid}>
            <hr/>
            <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
              <h3>{c.name}</h3>
              <p>unique dcID: {c.dcid}</p>
              <p>address: {c.addr}</p>
              <p>lat: {c.lat}, long: {c.long}</p>
              <button className="donate" onClick={() => prepareBox(c)}>Donate Here</button>
            </div>
          </div>
        )
      )
    } else {
      return (
        model.donation_centers_wishlists.map(c => 
          <div key={c.dcid}>
            <hr/>
            <div style={{paddingLeft:"10px",paddingRight:"10px",paddingTop:"10px",paddingBottom:"10px"}}>
              <h3>{c.name}</h3>
              <p>unique dcID: {c.dcid}</p>
              <p>address: {c.addr}</p>
              <p>lat: {c.lat}, long: {c.long}</p>
              <button className="donate" onClick={() => prepareBox(c)}>Donate Here</button>
            </div>
          </div>
        )
      )
    }
  }

  const prepareBox = (donation_center: DonationCenter) => {
    sessionStorage.setItem('prepareBoxPayload', JSON.stringify(donation_center))
    router.push('/prepareBox')
  }

  return (
    <div>
      <main>
        <Link href="/" className="button" style={{padding: "14px"}}>
          Back To Main
        </Link>
        <h1>Donor Dashboard</h1>

        <div>
          <MapComponent />
        </div>

        <p/>
        <br/>
        <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
          <div style={{width:"70%",outline:"solid"}}>
            <br/>
            <h2 style={{justifyContent:"center",alignItems:"center",display:"flex"}}>Search</h2>
            <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
              <input style={{width:"200px"}} type="text" id="mapQueryInput" placeholder="address, ZIP or wishlist item"></input>
            </div>
            <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
              <button className="queryMap" onClick={() => queryMap((document.getElementById("mapQueryInput") as HTMLInputElement).value)}>Address or ZIP</button>
              <pre> </pre>
              <button className="searchWishlist" onClick={() => searchByWishlistItem((document.getElementById("mapQueryInput") as HTMLInputElement).value)}>Wishlist Item</button>
            </div>
            <p/>
            <br/>
          </div>
        </div>
        <br/>
        <div style={{justifyContent:"center",alignItems:"center",display:"flex"}}>
          <div style={{width:"70%",outline:"solid"}}>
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
        <br/>
      </main>
    </div>
  );
}
