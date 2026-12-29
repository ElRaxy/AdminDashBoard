import React, { useState, useEffect } from 'react'
import '../css/recentSales.css'
import CardFilter from './CardFilter.jsx'
import RecentSalesTable from './RecentSalesTable.jsx'
import config from '../config'

function RecentSales() {
    const [items, setItems] = useState([])
    const [filter, setFilter] = useState('Today')
    const handleFilterChange = (filter) => {
        setFilter(filter)
    }

    const fetchItems = async () => {
        const response = await fetch(`${config.apiUrl}/recentorders`)
        if (!response.ok) return
        const data = await response.json()
        setItems(data)
    }
            
    useEffect(() => {
        fetchItems()
    }, [])

    return (
        <div className="card recent-sales overflow-auto" id="recent-sales">
            <CardFilter filterChange={handleFilterChange} />
            <div className="card-body">
                <h5 className="card-title">
                    Recent Sales <span>| {filter}</span>
                </h5>
                <RecentSalesTable items={items} />
            </div>
        </div> 
    )
}

export default RecentSales
