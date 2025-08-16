import { supabase } from './supabase';

export const taskService = {
  async uploadImage(file, filename) {
    try {
      const { data, error } = await supabase
        .storage
        .from('task-images')
        .upload(filename, file, { upsert: true });
        
      if (error) throw error;

      const { data: publicUrlData } = supabase
        .storage
        .from('task-images')
        .getPublicUrl(filename);

      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  },

  async createTask(task) {
    try {
      console.log('Attempting to create task in Supabase:', task);
      const { data, error } = await supabase
        .from('tasks')
        .insert([task])
        .select();

      if (error) {
        console.error('Supabase insert error:', error);
        throw new Error(`Supabase error: ${error.message}`);
      }
      
      console.log('Task successfully created in Supabase:', data[0]);
      return data[0];
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  async getTasks() {
    try {
      console.log('Fetching tasks from Supabase...');
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Supabase getTasks error:', error);
        throw new Error(`Failed to fetch tasks: ${error.message}`);
      }
      
      console.log(`Successfully fetched ${data?.length || 0} tasks from Supabase`);
      return data || [];
    } catch (error) {
      console.error('Error getting tasks:', error);
      throw error;
    }
  },

  async getTask(id) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting task:', error);
      throw error;
    }
  },

  async updateTaskStatus(id, status) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({ status })
        .eq('id', id)
        .select();
      
      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Error updating task status:', error);
      throw error;
    }
  }
};
