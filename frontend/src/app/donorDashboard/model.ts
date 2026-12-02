import { JSONValue } from "next/dist/server/config-shared"

// ENTITY object
export class Model {
    current_page: number = 0
    page_length: number = 5
    donation_centers: string = ""
    donation_center_markers: DonationCenter[] = []
    first_result_lat: number = 0
    first_result_long: number = 0
}

export class DonationCenter {
    dcid: number = 0
    name: string = ""
    addr: string = ""
    lat: number = 0
    long: number = 0

    constructor(dc: number, n: string, a: string, la: number, lo: number) {
        this.dcid = dc
        this.name = n
        this.lat = la
        this.long = lo
        this.addr = a
    }
}