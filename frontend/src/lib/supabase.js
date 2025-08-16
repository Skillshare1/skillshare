import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xfrwntzmhwiisjcomwvf.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhmcndudHptaHdpaXNqY29td3ZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQzNDA1OTgsImV4cCI6MjA2OTkxNjU5OH0.5LhpNk7me5uevP-1vMhahtY87m50zTTNdkosScxGrkg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database helper functions for tasks
export const taskService = {
  // Get all tasks
  async getTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Get tasks by status
  async getTasksByStatus(status) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Get tasks by location
  async getTasksByLocation(location) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .ilike('location', `%${location}%`)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Create a new task
  async createTask(taskData) {
    const { data, error } = await supabase
      .from('tasks')
      .insert([taskData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Update task status
  async updateTaskStatus(taskId, status, acceptedBy = null) {
    const updateData = { status }
    if (acceptedBy) updateData.accepted_by = acceptedBy
    
    const { data, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', taskId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Get task by ID
  async getTaskById(taskId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single()
    
    if (error) throw error
    return data
  }
}
