const express = require('express');
const router = express.Router();
const { getConnection, tableName } = require('../database');

// GET all clients
router.get('/', (req, res) => {
  const connection = getConnection();
  
  connection.query(`SELECT * FROM ${tableName}`, (err, results) => {
    connection.end();
    
    if (err) {
      console.error('Error fetching clients:', err);
      return res.status(500).json({ error: 'Failed to fetch clients' });
    }
    
    res.json(results);
  });
});

// GET single client by ID
router.get('/:id', (req, res) => {
  const connection = getConnection();
  const { id } = req.params;
  
  connection.query(`SELECT * FROM ${tableName} WHERE ID = ?`, [id], (err, results) => {
    connection.end();
    
    if (err) {
      console.error('Error fetching client:', err);
      return res.status(500).json({ error: 'Failed to fetch client' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json(results[0]);
  });
});

// POST - Insert new client
router.post('/', (req, res) => {
  const connection = getConnection();
  const { Names, Sex, Address, Phone, Email } = req.body;
  
  // Validate required fields
  if (!Names || !Sex) {
    return res.status(400).json({ error: 'Names and Sex are required fields' });
  }
  
  const query = `INSERT INTO ${tableName} (Names, Sex, Address, Phone, Email) VALUES (?, ?, ?, ?, ?)`;
  
  connection.query(query, [Names, Sex, Address || null, Phone || null, Email || null], (err, result) => {
    connection.end();
    
    if (err) {
      console.error('Error inserting client:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Failed to insert client' });
    }
    
    res.status(201).json({
      message: 'Client created successfully',
      clientId: result.insertId
    });
  });
});

// PUT - Update client
router.put('/:id', (req, res) => {
  const connection = getConnection();
  const { id } = req.params;
  const { Names, Sex, Address, Phone, Email } = req.body;
  
  // Validate required fields
  if (!Names || !Sex) {
    return res.status(400).json({ error: 'Names and Sex are required fields' });
  }
  
  const query = `UPDATE ${tableName} SET Names = ?, Sex = ?, Address = ?, Phone = ?, Email = ? WHERE ID = ?`;
  
  connection.query(query, [Names, Sex, Address || null, Phone || null, Email || null, id], (err, result) => {
    connection.end();
    
    if (err) {
      console.error('Error updating client:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Failed to update client' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json({ message: 'Client updated successfully' });
  });
});

// DELETE - Delete client
router.delete('/:id', (req, res) => {
  const connection = getConnection();
  const { id } = req.params;
  
  connection.query(`DELETE FROM ${tableName} WHERE ID = ?`, [id], (err, result) => {
    connection.end();
    
    if (err) {
      console.error('Error deleting client:', err);
      return res.status(500).json({ error: 'Failed to delete client' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    res.json({ message: 'Client deleted successfully' });
  });
});

module.exports = router;
