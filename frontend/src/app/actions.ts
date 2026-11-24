'use server'

import { cookies } from 'next/headers'

export async function saveToken(token: string) {
    const cookieStore = await cookies()

    cookieStore.set('token', token, {
        httpOnly: true
    })
}

export async function checkToken() {
    const cookieStore = await cookies()

    const token = cookieStore.get('token')?.value

  if (!token) {
    return false
  }
    
  let payload = { "token" : token }
  fetch("https://eb06cgsyc4.execute-api.us-east-2.amazonaws.com/prod/donation/checkToken", 
    {
        method: "POST",
        body: JSON.stringify(payload)
    }).then((response) => response)
  return true
}