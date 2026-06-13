import eventEnable from '../../core/eventEnable';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import AbstractLocation from '../../messages/AbstractLocation';
import Handles from '../../core/Handles';
let instance = null, params = null;
export default class LocationPickerMenuViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new LocationPickerMenuViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor({geocoding, key, autocomplete, useGoogle}){
		this._getFormattedAddressAndAddressComponentsFromLatLng =
			geocoding.getFormattedAddressAndAddressComponentsFromLatLng;
		eventEnable(this);
		this.dispose = this.dispose.bind(this);
		this._key = key;
		this._autocomplete = autocomplete;
		this._validate = this._validate.bind(this);
		this.save = this.save.bind(this);
		this.show = this.show.bind(this);
		this._updateFormattedAddressAndAddressComponentsFromLatLng= this._updateFormattedAddressAndAddressComponentsFromLatLng.bind(this);
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)
		});
		exposeBinding(this, 'latLng', ()=>this.latLng, (value)=>this.latLng = value);
		exposeBinding(this, 'formattedAddress', ()=>this.formattedAddress, (value)=>this.formattedAddress = value);
		exposeBinding(this, 'addressComponents', ()=>this.addressComponents, (value)=>this.addressComponents = value);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'textSearchExpanded', ()=>this.textSearchExpanded, (value)=>this.textSearchExpanded = value);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'saveDisabled', ()=>this.saveDisabled);
		exposeBinding(this, 'placeName', ()=>this.placeName, (value) => this.placeName = value);
	}
	get autocomplete(){
		return this._autocomplete;
	}
	get key(){
		return this._key;
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get latLng(){
		return this._latLng;
	}
	set latLng(value){
		if(this._latLng===value)return;
		this._latLng = value;	
		if(value){
			try{
				this._updateFormattedAddressAndAddressComponentsFromLatLng(value);
			}
			catch(err){
				console.error(err);
			}
		}
		this.bindingsHandler.changed('latLng', value);
		this.bindingsHandler.changed('saveDisabled', this.saveDisabled);
	}
	get formattedAddress(){
		return this._formattedAddress;
	}
	set formattedAddress(value){
		if(this._formattedAddress===value)return;
		this._formattedAddress = value;
		this.bindingsHandler.changed('formattedAddress', value);
	}
	get addressComponents(){
		return this._addressComponents;
	}
	set addressComponents(value){
		if(this._addressComponents===value)return;
		this._addressComponents = value;
		this.bindingsHandler.changed('addressComponents', value);
	}
	get placeName(){
		return this._placeName;
	}
	set placeName(value){
		if(this._placeName===value)return;
		this._placeName = value;
		this.bindingsHandler.changed('placeName', value);
	}
	get textSearchExpanded(){
		return this._textSearchExpanded;
	}
	set textSearchExpanded(value){
		if(this._textSearchExpanded===value)return;
		this._textSearchExpanded = value;
		this.bindingsHandler.changed('textSearchExpanded', value);
	}
	get saveDisabled(){
		return isNullOrUndefined(this.latLng);
	}
	show({save, abstractLocation, markerPlaced, latLng}){
		if(isNullOrUndefined(markerPlaced))
			markerPlaced = true;
		if(abstractLocation){
			const{addressComponents, formattedAddress, latLng}=abstractLocation;
			if(markerPlaced){
				this.addressComponents = addressComponents;
				this.formattedAddress = formattedAddress;
				this._latLng = latLng;
				this.bindingsHandler.changed('latLng', latLng);
			}
			else
			{
				this.addressComponents = null;
				this.formattedAddress = null;
				this._latLng = null;
				this.bindingsHandler.changed('latLng', null);
				this.dispatchEvent({type:'moveMapToLatLng', latLng});
			}
		}
		else{
			if(latLng){
				this.addressComponents = null;
				this.formattedAddress = null;
				if(markerPlaced){
					this._latLng = latLng;
					this.bindingsHandler.changed('latLng', latLng);
				}
				else
				{
					this._latLng = null;
					this.bindingsHandler.changed('latLng', null);
					this.dispatchEvent({type:'moveMapToLatLng', latLng});
				}
			}
		}
		this._save = save;
		this.visible = true;
	}
	static show({save, abstractLocation, markerPlaced}){
		LocationPickerMenuViewModel.instance.show({save, abstractLocation, markerPlaced});
	}
	save(){
		if(!this._validate())
			return;
		console.log('formatted address was ');
		console.log(this.formattedAddress);
		console.log(this.placeName);
		this._save(
			{
				latLng:this.latLng, 
				formattedAddress:this.formattedAddress, 
				addressComponentsSerialized:JSON.stringify(this.addressComponentsSerialized),
				placeName:this.placeName
			}
		);
		this.visible = false;
	}
	_validate(){
		return true;
	}
	_updateFormattedAddressAndAddressComponentsFromLatLng(latLng){
		if(isNullOrUndefined(latLng))
		{
			this.formattedAddress = null;
			this.addressComponents = null;
			return;
		}
		this._getFormattedAddressAndAddressComponentsFromLatLng(latLng).
			then(({formattedAddress, addressComponents})=> {
				this.formattedAddress = formattedAddress;
				this.addressComponents = addressComponents;
				this.bindingsHandler.changed('formattedAddress', this.formattedAddress);
				this.bindingsHandler.changed('addressComponents', this.addressComponents);
				//setQuadrantTree(QuadTree.getMyQuadrants(selectedGeolocation));
			}).catch((err)=>{
				this.formattedAddress = null;
				this.addressComponents = null;
				console.error(err);
			});
	}
	dispose(){
		this._busyHandles.dispose();
		this.bindingsHandler.dispose();
	}
}
exposeBinding(LocationPickerMenuViewModel, 'instance', ()=>instance);