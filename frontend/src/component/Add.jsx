import React, { useState } from 'react';
import { X } from 'lucide-react';
import { modalStyles } from '../assets/dummyStyles';

const AddTransactionModal = ({
    showModal,
    setShowModal,
    newTransaction,

    
    setNewTransaction,
    handleAddTransaction,
    type = "both",
    title = "Add New Transaction",
    buttonText = "Add Transaction",
    categories = ["Food", "Housing", "Transport", "Shopping", "Entertainment", "Utilities", "Healthcare", "Salary", "Freelance", "Investments", "Bonus", "Other"],
    color = "teal"
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!showModal) return null;

    // Get current date in YYYY-MM-DD format
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentDate = today.toISOString().split('T')[0];
    const minDate = `${currentYear}-01-01`;

    const colorClass = modalStyles.colorClasses[color] || modalStyles.colorClasses.teal;
    const submitBg = colorClass.button;

    return (
        <div className={modalStyles.overlay}>
            <div className={`${modalStyles.modalContainer} max-h-[90vh] overflow-y-auto`}>
                <div className={modalStyles.modalHeader}>
                    <h3 className={modalStyles.modalTitle}>
                        {title}
                    </h3>
                    <button
                        onClick={() => setShowModal(false)}
                        className={modalStyles.closeButton}
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (isSubmitting) return;
                    setIsSubmitting(true);
                    try {
                        await handleAddTransaction(e);
                    } finally {
                        setIsSubmitting(false);
                    }
                }}>
                    <div className={modalStyles.form}>
                        <div>
                            <label className={modalStyles.label}>Description</label>
                            <input
                                type="text"
                                value={newTransaction.description}
                                onChange={(e) => {
                                    setNewTransaction((prev) => ({
                                        ...prev,
                                        description: e.target.value
                                    }));
                                }}
                                className={modalStyles.input(colorClass.ring)}
                                placeholder={
                                    type === "both"
                                        ? "Salary, Funds, etc."
                                        : "Groceries, Rent, etc."
                                }
                                required
                            />
                        </div>

                        <div>
                            <label className={modalStyles.label}>Amount</label>
                            <input
                                type="number"
                                value={newTransaction.amount}
                                onChange={(e) => {
                                    setNewTransaction((prev) => ({
                                        ...prev,
                                        amount: e.target.value
                                    }));
                                }}
                                className={modalStyles.input(colorClass.ring)}
                                placeholder="0.00"
                                required
                            />
                        </div>
                        {type === "both" && (
                            <div>
                                <label className={modalStyles.label}>Type</label>
                                <div className={modalStyles.typeButtonContainer}>
                                    <button
                                        type="button"
                                        className={modalStyles.typeButton(
                                            newTransaction.type === 'income',
                                            modalStyles.colorClasses.teal.typeButtonSelected
                                        )}
                                        onClick={() => setNewTransaction(prev => ({ ...prev, type: 'income' }))}
                                    >
                                        Income
                                    </button>
                                    <button
                                        type="button"
                                        className={modalStyles.typeButton(
                                            newTransaction.type === 'expense',
                                            modalStyles.colorClasses.orange.typeButtonSelected
                                        )}
                                        onClick={() => setNewTransaction(prev => ({ ...prev, type: 'expense' }))}
                                    >
                                        Expense
                                    </button>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className={modalStyles.label}>Category</label>
                            <select
                                value={newTransaction.category}
                                onChange={(e) => {
                                    setNewTransaction((prev) => ({
                                        ...prev,
                                        category: e.target.value,
                                    }))
                                }}
                                className={modalStyles.input(colorClass.ring)}>
                                {categories.map((cat) => (
                                    <option value={cat} key={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={modalStyles.label}>Date</label>
                            <input
                                type="date"
                                value={newTransaction.date}
                                onChange={(e) =>
                                    setNewTransaction((prev) => ({
                                        ...prev,
                                        date: e.target.value
                                    }))
                                }
                                className={modalStyles.input(colorClass.ring)}
                                min={minDate}
                                max={currentDate}
                                required
                            />
                        </div>


                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`${modalStyles.submitButton(submitBg)} disabled:opacity-60 disabled:cursor-not-allowed`}>
                            {isSubmitting ? "Adding..." : buttonText}
                        </button>

                    </div>
                </form>

            </div>
        </div>
    )
}
export default AddTransactionModal