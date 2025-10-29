import React from 'react'
import "./LoginError.css"
import { Button } from '@mui/material'
import { Link } from 'react-router-dom'

function LoginError() {
  return (
    <div className='login-error'>
        <div className='login-error-box'>
        <h3>נא להתחבר למשתמש</h3>
        <Link to={"/"}>
        <Button variant='outlined' size='large' color='primary'>להתחברות</Button>
        </Link>
        </div>
    </div>
  )
}

export default LoginError