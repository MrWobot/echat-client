import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback'; 
let params, instance = null;
export default class SearchBaseViewModel{
	constructor({}){
		this._setSelected = this._setSelected.bind(this);
		eventEnable(this);
		enableAcceptBindings(this);
		this._clickedEntry= this._clickedEntry.bind(this);
		this.clear = this.clear.bind(this);
		this.show = this.show.bind(this);
		this.hide = this.hide.bind(this);
		this.up = this.up.bind(this);
		this.down = this.down.bind(this);
		this.enter = this.enter.bind(this);
		this.dispose = this.dispose.bind(this);
		this._setSearchString = this._setSearchString.bind(this);
		this._frequencyLimitedCallbackDoRequest = new FrequencyLimitedCallback({
			frequencyHz:2, callback:()=>this._doRequest()});
		this._visible = false;
		this._entries = [];
		exposeBinding(this, 'entries', ()=>this.entries);
		exposeBinding(this, 'visible', ()=>this.visible);
		exposeBinding(this, 'position', ()=>this.position);
		exposeBinding(this, 'searchString', ()=>this.searchString);
	}
	get searchString(){
		return this._searchString;
	}
	_setSearchString(value){
		if(this._searchString===value)return;
		this._searchString = value;
		this.bindingsHandler.changed('searchString', value);
	}
	get clearSearchVisible(){
		return this._clearSearchVisible;
	}
	get focusedSearch(){
		return this._focusedSearch;
	}
	set focusedSearch(value){
		if(this._focusedSearch===value)return;
		this._focusedSearch = value;
		this.bindingsHandler.changed('focusedSearch', value);
		//this.bindingsHandler.changed('showSearchResults', this.showSearchResults);
	}
	get entries(){
		return this._entries;
	}
	get _hasEntries(){
		return this._entries&&(this._entries.length>0);
	}
	_setEntries(value){
		this._entries = value;
		this.bindingsHandler.changed('entries', value);
		if(!value||this._entries.length<1){
			this._setSelected(null);
			return;
		}
		if(this._selected){
			const currentSelectedEntryStillExists = !isNullOrUndefined(
				this._entries.filter(u=>u.userId===this._selected.userId)[0]);
			if(currentSelectedEntryStillExists)return;
		}
		this._setSelected(this._entries[0]);
	}
	get selected(){
		return this._selected;
	}
	_setSelected(value){
		if(this._selected===value)return;
		if(this._selected)
			this._selected.selected = false;
		this._selected = value;
		if(value)
			value.selected = true;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get position(){
		return this._position;
	}
	clear(){
		this._setEntries(null);
	}
	show({searchString, callbackSelected, position, api}){
		this._api = api;
		this._callbackSelected = callbackSelected;
		this._position = position;
		this.visible = true;
		this.bindingsHandler.changed('position', this._position);
		this._searchString = searchString;
		this.bindingsHandler.changed('searchString', searchString);
		this._frequencyLimitedCallbackDoRequest.trigger();
	}
	hide(){
		this.visible = false;
		this._setSearchString(null);
	}	
	up(){
		if(!this._hasEntries)return;
		if(!this._selected){	
			this._setSelected(this._entries[this._entries.length-1]);
			return;
		}
		const selectedIndex = this._entries.indexOf(this._selected);
		if(selectedIndex<0){
			this._setSelected(this._entries[this._entries.length-1]);
			return;
		}
		let nextSelectedIndex = selectedIndex-1;
		if(nextSelectedIndex<0){
			nextSelectedIndex = this._entries.length-1;
		}
		this._setSelected(this._entries[nextSelectedIndex]);
	}
	down(){
		if(!this._hasEntries)return;
		if(!this._selected){	
			this._setSelected(this._entries[0]);
			return;
		}
		const selectedIndex = this._entries.indexOf(this._selected);
		if(selectedIndex<0){
			this._setSelected(this._entries[0]);
			return;
		}
		let nextSelectedIndex = selectedIndex+1;
		if(nextSelectedIndex>=this._entries.length){
			nextSelectedIndex = 0;
		}
		this._setSelected(this._entries[nextSelectedIndex]);
	}
	enter(){
		if(isNullOrUndefined(this._selected)){
			if(this._enterWithNoSelectedEntry)
				this._enterWithNoSelectedEntry();
			return;
		}
		this._clickedEntry({model:this._selected});
	}
	_clickedEntry({model}){
		console.log(model);
		setTimeout(()=>{
			if(this._callbackSelected)
				this._callbackSelected(model);
			this._callbackSelected= null;
			this.visible = false;
		}, 0);
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}