import React from 'react';
import { Card, CardContent, CardActions, Typography, Button } from '@mui/material';

export default function ProductCard({ product, onOrder, onEdit, onDelete }) {
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6">{product.name}</Typography>
                <Typography variant="subtitle1" color="text.secondary">
                    {product.price?.toFixed(2)} ₴
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>{product.description}</Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    Stock: {product.stock} | Seller: {product.seller}
                </Typography>
            </CardContent>
            <CardActions sx={{ justifyContent: 'flex-end', gap: 1 }}>
                {onOrder && <Button size="small" variant="contained" onClick={onOrder}>Order</Button>}
                {onEdit && <Button size="small" variant="outlined" onClick={onEdit}>Edit</Button>}
                {onDelete && <Button size="small" color="error" variant="outlined" onClick={onDelete}>Delete</Button>}
            </CardActions>
        </Card>
    );
}
