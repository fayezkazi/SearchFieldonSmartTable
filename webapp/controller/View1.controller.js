sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
],
function (Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("my.searchsmarttable.controller.View1", {
        onInit: function () {
            // Store original data for frontend search
            this._aOriginalData = [];
            this._aFilteredData = [];
            
            // Add keyboard shortcut for Ctrl+F to focus on search field
            var that = this;
            document.addEventListener("keydown", function(oEvent) {
                if (oEvent.ctrlKey && oEvent.key === "f") {
                    oEvent.preventDefault();
                    var oSearchField = that.byId("idFrontendSearch");
                    if (oSearchField) {
                        oSearchField.focus();
                    }
                }
            });
            
            // Listen to SmartTable data updates to capture original data
            var oSmartTable = this.byId("idSmartTable");
            if (oSmartTable) {
                oSmartTable.attachDataReceived(this._onDataReceived, this);
            }
        },
        
        _onDataReceived: function(oEvent) {
            // Store the original data when it's loaded from backend
            var oTable = this.byId("idSmartTable").getTable();
            if (oTable) {
                var aItems = oTable.getItems();
                this._aOriginalData = [];
                
                aItems.forEach(function(oItem) {
                    var oContext = oItem.getBindingContext();
                    if (oContext) {
                        this._aOriginalData.push(oContext.getObject());
                    }
                }.bind(this));
                
                console.log("Original data captured: " + this._aOriginalData.length + " items");
            }
        },
        
        onFrontendSearch: function(oEvent) {
            var sQuery = "";
            
            // Handle both search and liveChange events
            if (oEvent.getParameter("newValue") !== undefined) {
                sQuery = oEvent.getParameter("newValue");
            } else if (oEvent.getParameter("query") !== undefined) {
                sQuery = oEvent.getParameter("query");
            }
            
            // Handle refresh button click (clear search)
            if (oEvent.getParameter("refreshButtonPressed")) {
                sQuery = "";
                oEvent.getSource().setValue("");
            }
            
            // Console log to prove no backend calls
            console.log("=== FRONTEND SEARCH TRIGGERED ===");
            console.log("Query: '" + sQuery + "'");
            console.log("This will NOT make any backend calls!");
            
            this._filterTable(sQuery);
        },
        
        _filterTable: function(sQuery) {
            console.log("=== FRONTEND-ONLY SEARCH - NO BACKEND CALLS ===");
            console.log("Search query: '" + sQuery + "'");
            
            var oSmartTable = this.byId("idSmartTable");
            var oTable = oSmartTable.getTable();
            
            if (!oTable || this._aOriginalData.length === 0) {
                console.log("No table or no original data available yet");
                return;
            }
            
            // If no search query, show all original data
            if (!sQuery || sQuery.length === 0) {
                this._aFilteredData = this._aOriginalData.slice(); // Copy array
                console.log("No search query - showing all " + this._aFilteredData.length + " items");
            } else {
                // Filter data in memory - NO backend calls
                var sLowerQuery = sQuery.toLowerCase();
                this._aFilteredData = this._aOriginalData.filter(function(oItem) {
                    var bTableNameMatch = oItem.TableName && oItem.TableName.toLowerCase().indexOf(sLowerQuery) !== -1;
                    var bFieldMatch = oItem.Field && oItem.Field.toLowerCase().indexOf(sLowerQuery) !== -1;
                    var bTableFieldMatch = oItem.TableField && oItem.TableField.toLowerCase().indexOf(sLowerQuery) !== -1;
                    var bDescriptionMatch = oItem.Description && oItem.Description.toLowerCase().indexOf(sLowerQuery) !== -1;
                    
                    return bTableNameMatch || bFieldMatch || bTableFieldMatch || bDescriptionMatch;
                });
                
                console.log("Filtered " + this._aOriginalData.length + " items down to " + this._aFilteredData.length + " items");
            }
            
            // Update the table display with filtered data
            this._updateTableDisplay();
        },
        
        _updateTableDisplay: function() {
            var oTable = this.byId("idSmartTable").getTable();
            var aItems = oTable.getItems();
            
            // Hide/show existing rows based on filtered data
            aItems.forEach(function(oItem, iIndex) {
                var oContext = oItem.getBindingContext();
                if (oContext) {
                    var oItemData = oContext.getObject();
                    
                    // Check if this item should be visible
                    var bShouldShow = this._aFilteredData.some(function(oFilteredItem) {
                        return oFilteredItem.TableName === oItemData.TableName && 
                               oFilteredItem.Field === oItemData.Field;
                    });
                    
                    oItem.setVisible(bShouldShow);
                }
            }.bind(this));
            
            // Update table header with count
            this._updateTableTitle(this._aFilteredData.length, this.byId("idFrontendSearch").getValue());
            
            console.log("Table display updated - " + this._aFilteredData.length + " visible items");
        },
        
        _updateTableTitle: function(iVisibleRows, sQuery) {
            var oSmartTable = this.byId("idSmartTable");
            var sOriginalHeader = "Smart Table";
            
            if (sQuery && sQuery.length > 0) {
                var sNewHeader = sOriginalHeader + " (Filtered: " + iVisibleRows + " items)";
                oSmartTable.setHeader(sNewHeader);
            } else {
                oSmartTable.setHeader(sOriginalHeader);
            }
        }
    });
});
