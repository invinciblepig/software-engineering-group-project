import { JSONValue } from "next/dist/server/config-shared"

// ENTITY object
export class Model {
    page_length: number = 5

    current_page: number = 0
    donation_centers: DonationCenter[] = []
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
        this.addr = a
        this.lat = la
        this.long = lo
    }
}