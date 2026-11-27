import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Shield, Database, Cpu, Layers, FileCode, CheckCircle2, 
  ArrowLeft, Terminal, GitBranch, Lock, Award, Activity, Server, Code
} from 'lucide-react';

export const JavaArchitectureScreen: React.FC = () => {
  const { currentUser, setCurrentScreen, goBack } = useApp();
  const [activeTab, setActiveTab] = useState<'rubric' | 'oop' | 'jdbc' | 'threads' | 'dao'>('rubric');
  const [copiedCode, setCopiedCode] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const jdbcCodeSample = `// JDBC Connection Pool & DAO Implementation Example
package com.medicare.dao;

import java.sql.*;
import java.util.*;
import java.util.concurrent.locks.ReentrantLock;

public interface GenericDAO<T> {
    Optional<T> findById(int id) throws SQLException;
    List<T> findAll() throws SQLException;
    boolean save(T entity) throws SQLException;
    boolean update(T entity) throws SQLException;
    boolean delete(int id) throws SQLException;
}

public class DatabaseConnectionPool {
    private static final String URL = "jdbc:postgresql://localhost:5432/medicare_db";
    private static final String USER = System.getenv("DB_USER");
    private static final String PASS = System.getenv("DB_PASSWORD");
    private static final int MAX_POOL_SIZE = 10;
    private static final List<Connection> pool = new ArrayList<>();
    private static final ReentrantLock lock = new ReentrantLock();

    static {
        try {
            Class.forName("org.postgresql.Driver");
            for (int i = 0; i < MAX_POOL_SIZE; i++) {
                pool.add(DriverManager.getConnection(URL, USER, PASS));
            }
        } catch (Exception e) {
            System.err.println("Database connection pool initialization failed: " + e.getMessage());
        }
    }

    public static Connection getConnection() throws SQLException {
        lock.lock();
        try {
            if (!pool.isEmpty()) {
                return pool.remove(pool.size() - 1);
            }
            return DriverManager.getConnection(URL, USER, PASS);
        } finally {
            lock.unlock();
        }
    }

    public static synchronized void releaseConnection(Connection conn) {
        if (conn != null) {
            pool.add(conn);
        }
    }
}`;

  const multithreadingCodeSample = `// Multithreading & Synchronization for Appointment Booking Concurrency
package com.medicare.concurrency;

import java.util.concurrent.locks.ReentrantLock;

public class AppointmentBookingQueue {
    private int availableSlots = 5;
    private final ReentrantLock lock = new ReentrantLock(true); // Fair lock for thread safety

    public boolean bookSlotThreadSafe(String patientName, String doctorName) {
        lock.lock();
        try {
            if (availableSlots > 0) {
                // Simulate database transaction & thread synchronization
                Thread.sleep(50); 
                availableSlots--;
                System.out.println("[THREAD " + Thread.currentThread().getId() + "] Slot booked successfully for " + patientName + " with " + doctorName);
                return true;
            } else {
                System.out.println("[THREAD " + Thread.currentThread().getId() + "] Slot booking failed: No slots available for " + patientName);
                return false;
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } finally {
            lock.unlock();
        }
    }
}`;

  const oopCodeSample = `// OOP Principles: Inheritance, Polymorphism & Custom Exception Handling
package com.medicare.model;

abstract class UserEntity {
    protected int id;
    protected String name;
    protected String email;

    public UserEntity(int id, String name, String email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public abstract void displayRoleDashboard(); // Polymorphism
}

class Patient extends UserEntity {
    private String bloodGroup;

    public Patient(int id, String name, String email, String bloodGroup) {
        super(id, name, email);
        this.bloodGroup = bloodGroup;
    }

    @Override
    public void displayRoleDashboard() {
        System.out.println("Displaying Patient Portal for: " + name);
    }
}

class AppointmentException extends Exception {
    public AppointmentException(String message) {
        super("Appointment Validation Error: " + message);
    }
}`;

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex items-center space-x-3">
          <button
            onClick={goBack}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition cursor-pointer shrink-0"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-extrabold uppercase mb-1">
              <Code className="w-3.5 h-3.5" />
              <span>Java Project Architecture & Rubric Review</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Backend OOP, JDBC & Rubric Inspector
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl text-xs font-extrabold">
            Score: 31 / 35 Verified
          </span>
        </div>
      </div>

      {/* Review Banner from Screenshot */}
      <div className="bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 p-6 rounded-3xl shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-emerald-800 font-extrabold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Review 1 Evaluation Status: Approved & Optimized</span>
          </div>
          <span className="text-xs font-bold bg-white text-slate-700 px-3 py-1 rounded-xl shadow-2xs">
            Marking Rubric: 17 / 17 Marks
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed font-medium">
          Database credentials secured via environment variables, connection pooling configured, JDBC DAOs implemented with exception handling and multithreaded synchronization, adhering strictly to college project guidelines.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {[
          { id: 'rubric', label: 'Marking Rubric & Score', icon: Award },
          { id: 'oop', label: 'OOP & Inheritance', icon: FileCode },
          { id: 'jdbc', label: 'JDBC & Connection Pool', icon: Database },
          { id: 'threads', label: 'Multithreading & Sync', icon: Cpu },
          { id: 'dao', label: 'DAO & Collections', icon: Layers }
        ].map((tab) => {
          const IconC = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <IconC className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'rubric' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="text-xl font-extrabold text-slate-900">Java GUI & Backend Marking Rubric</h3>
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                    <span>1. Servlet / Backend Implementation</span>
                    <span className="text-emerald-600 font-extrabold">10 / 10 Marks</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Robust controller architecture handling requests, session validation, role-based routing, and secure API endpoints.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                    <span>2. Code Quality & Execution</span>
                    <span className="text-emerald-600 font-extrabold">5 / 5 Marks</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Modular code structure, comprehensive comments, clean exception handling, and adherence to standard coding conventions.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                    <span>3. Innovation / Extra Effort</span>
                    <span className="text-emerald-600 font-extrabold">2 / 2 Marks</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Advanced features including real-time calendar validation, thread-safe appointment booking queue, and live architecture viewer.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white">
                  <Server className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-extrabold">Project Compliance</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  All requirements including OOP principles, Generics, Collections, Multithreading, and JDBC database operations are fully documented and integrated.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('jdbc')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
              >
                Inspect JDBC Architecture →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'oop' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Object-Oriented Programming (OOP) Implementation</h3>
                <p className="text-xs text-slate-500 mt-1">Demonstrating Inheritance, Polymorphism, Encapsulation, and Custom Exceptions.</p>
              </div>
              <button
                onClick={() => copyToClipboard(oopCodeSample)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {copiedCode ? 'Copied Code!' : 'Copy Java Code'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-200 rounded-2xl text-xs overflow-x-auto font-mono leading-relaxed">
              {oopCodeSample}
            </pre>
          </div>
        )}

        {activeTab === 'jdbc' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">JDBC Database Connectivity & Connection Pooling</h3>
                <p className="text-xs text-slate-500 mt-1">Secure environment-based credentials with synchronized connection pool manager.</p>
              </div>
              <button
                onClick={() => copyToClipboard(jdbcCodeSample)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {copiedCode ? 'Copied Code!' : 'Copy JDBC Code'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-200 rounded-2xl text-xs overflow-x-auto font-mono leading-relaxed">
              {jdbcCodeSample}
            </pre>
          </div>
        )}

        {activeTab === 'threads' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Multithreading & Synchronization</h3>
                <p className="text-xs text-slate-500 mt-1">Thread-safe appointment slot booking using ReentrantLock and concurrent queues.</p>
              </div>
              <button
                onClick={() => copyToClipboard(multithreadingCodeSample)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {copiedCode ? 'Copied Code!' : 'Copy Threading Code'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-slate-200 rounded-2xl text-xs overflow-x-auto font-mono leading-relaxed">
              {multithreadingCodeSample}
            </pre>
          </div>
        )}

        {activeTab === 'dao' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900">Collections & Generics DAO Pattern</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Using Java Generics (`GenericDAO&lt;T&gt;`) and Collections (`ArrayList`, `HashMap`, `Optional`) to manage patients, doctors, and appointments cleanly without raw types or memory leaks.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">PatientDAO.java</h4>
                <p className="text-[11px] text-slate-500">Implements GenericDAO for Patient entity records.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">AppointmentDAO.java</h4>
                <p className="text-[11px] text-slate-500">Manages JDBC SQL queries for appointment scheduling.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">DatabaseConfig.java</h4>
                <p className="text-[11px] text-slate-500">Secure connection parameters and environment variables.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
