'use client'
import Image from "next/image";
import styles from "../page.module.css";
import Link from "next/link";
import React from 'react'
import { useEffect } from "react";
import { Model, DonationCenter } from './model'

import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap, useMapEvent } from 'react-leaflet';
import "leaflet/dist/leaflet.css";

import { GeoSearchControl, MapBoxProvider, OpenStreetMapProvider } from 'leaflet-geosearch';
import 'leaflet-geosearch/assets/css/leaflet.css';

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

    let val = await listResponse(model.current_page * model.page_length + 1, model.current_page * model.page_length + model.page_length)
    //let val = await response(1, 3)
    let result = await val.json()
    // model.donation_centers = ""
    model.donation_centers = []
    try {
      for (const c of result.body.DonationCenters) {
        model.donation_centers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
        // model.donation_centers += "\n" + c.username + "\nunique dcID: " + c.dcID + "\n" + c.address + "\nlat: " + c.latitude + " long: " + c.longitude + "\n"
        // if (!model.donation_center_markers.some((dc: DonationCenter) => dc.dcid == c.dcID)) {
        //   model.donation_center_markers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
        // }
      }
      if (model.donation_centers.length == 0) {
        document.getElementById("error")!.textContent = "No more donation centers to list"
      } else {
        document.getElementById("error")!.textContent = ""
      }
      //document.getElementById("response")!.textContent = model.donation_centers
    } catch (error) {
      document.getElementById("error")!.textContent = JSON.stringify(result) //model.donation_centers
    }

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
    // document.getElementById("mapQueryResults")!.textContent = JSON.stringify(result.body.DonationCenters)

    model.donation_center_markers = []

    model.center_lat = center[0].y
    model.center_long = center[0].x

    for (const c of result.body.DonationCenters) {
      model.donation_center_markers.push(new DonationCenter(c.dcID, c.username, c.address, c.latitude, c.longitude))
    }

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

  function MapComponent() {
    return (
      <MapContainer id="map" center={[model.center_lat, model.center_long]} zoom={10} style={{ height: '500px', width: '100%', resize: 'both', overflow: 'hidden' }}>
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
    )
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

        <h2>Search on Map</h2>
        <input type="text" id="mapQueryInput" placeholder="Search by address or ZIP"></input>
        <button className="queryMap" onClick={() => queryMap((document.getElementById("mapQueryInput") as HTMLInputElement).value)}>query map</button>
        {/* <p id="mapQueryResults">map query results go here</p> */}
        <p/>
        <br/>

        {/* {
          model.donation_center_markers.map(c => 
              <div key={c.dcid}>
                <p>{c.name}</p>
                <p>unique dcID: {c.dcid}</p>
                <p>address: {c.addr}</p>
                <p>lat: {c.lat}, long: {c.long}</p>
                <br/>
              </div>
            )
        } */}

        <div style={{width:"50%",outline:"solid"}}>
          <h2>Donation Centers</h2>
          <button className="paginateDown" onClick={() => listDonationCenters(-1)}>←</button>&nbsp;
          <button id="page" className="button" onClick={() => listDonationCenters(0)}>Page 0</button>&nbsp;
          <button className="paginateUp" onClick={() => listDonationCenters(1)}>→</button>
          {/* <pre id="response">list will show here</pre> */}
          {
            model.donation_centers.map(c => 
                <div key={c.dcid}>
                  <hr/>
                  <br/>
                  <h3>{c.name}</h3>
                  <p>unique dcID: {c.dcid}</p>
                  <p>address: {c.addr}</p>
                  <p>lat: {c.lat}, long: {c.long}</p>
                  <br/>
                </div>
              )
          }
          <p id="error"></p>
        </div>
      </main>
    </div>
  );
}
