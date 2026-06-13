import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MenuCategoryGroupViewModel from './MenuCategoryGroupViewModel';
import FlagType from '../../enums/FlagType';
import FlagScopeType from '../../enums/FlagScopeType';
let instance = null, params = null;
export default class ReportMenuViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new ReportMenuViewModel(params);
		ReportMenuViewModel.bindingsHandler.changed('instance', instance);
		return instance;
	}
	static get instance(){
		if(instance==null)
			throw new Error('Not initialized');
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor({api}){
		this._api = api;
		const categories = [
			{	
				value:FlagType.Spam
			},
			{
				text:'Harassment, abuse or bullying', 
				categories:[
					{
						value:FlagType.ThreateningRealWorld
					},
					{
						value:FlagType.Doxxing
					},
					{
						value:FlagType.VerbalAbuse
					},
					{
						value:FlagType.OffensiveVulgarLanguage
					},
					{
						value:FlagType.IncitingHate
					},
					{
						value:FlagType.BypassingBanBlock
					},
					{
						value:FlagType.Stalking
					}
				]
			},
			{//[/]
				value:FlagType.SuicideSelfHarm
			},
			{
				text:'Under 18 related problem', 
				categories:[
					{
						value:FlagType.UnderageContent
					},
					{
						value:FlagType.Grooming
					},
					{
						value:FlagType.MinorInAdultSpace
					},
				]
			},
			{
				text:'Illegal, violent, hateful or disturbing content', 
				categories:[
					{
						value:FlagType.GlorifyingViolence
					},
					{
						value:FlagType.IncitingHate
					},
					{
						value:FlagType.IllegalContent
					},
				]
			},
			{
				value:FlagType.SaleIllegalRestricted
			},
			{
				text:'Graphic, explicit or unwanted sexual content', 
				categories:[
					{
						value:FlagType.IllegalContent
					},
					{
						value:FlagType.Nudes
					},
					{
						value:FlagType.Stalking
					},
				]
			},
			{//[/]
				text:'Scam, fraud or misinformation', 
				categories:[
					{
						value:FlagType.MisinformationConspiracyTheories
					},
					{
						value:FlagType.Phishing
					}
				]
			},
			{
				value:FlagType.ThreateningRealWorld
			},
			{
				value:FlagType.Other
			}
		];
		let applyTextToCategories;
		applyTextToCategories = (c)=>{
				c.forEach(d=>{
					if(d.categories)
						applyTextToCategories(d.categories);
					else{
						d.text = FlagType.getText(d.value);
					}
				});
		};
		applyTextToCategories(categories);
		this._setVisibleCategoryGroup = this._setVisibleCategoryGroup.bind(this);
		this._clickedCategory = this._clickedCategory.bind(this);
		this._setScopeType = this._setScopeType.bind(this);
		this._setSummarising = this._setSummarising.bind(this);
		this._updateHasBack = this._updateHasBack.bind(this);
		this._setSelectedCategory = this._setSelectedCategory.bind(this);
		
		this.back = this.back.bind(this);
		this.show = this.show.bind(this);
		this.submit = this.submit.bind(this);
		this.dispose = this.dispose.bind(this);
		
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'categoryEntries', ()=>this.categoryEntries);
		exposeBinding(this, 'hasBack', ()=>this.hasBack);
		exposeBinding(this, 'scopeType', ()=>this.scopeType);
		exposeBinding(this, 'scopeTypeSubstring', ()=>this.scopeTypeSubstring);
		exposeBinding(this, 'additionalDetails', ()=>this.additionalDetails, (value)=>this.additionalDetails = value);
		exposeBinding(this, 'selectedCategory', ()=>this.selectedCategory);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'summarising', ()=>this.summarising);
		this._groups = [];
		this._rootCategories = new MenuCategoryGroupViewModel({
			categories, 
			getParent:()=>null, 
			clickedCategory:this._clickedCategory, 
			groups:this._groups
		});
		this._visibleCategoryGroup = this._rootCategories;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get busy(){
		return false;
	}
	get categoryEntries(){
		return this._visibleCategoryGroup?.entries;
	}
	get scopeType(){
		return this._scopeType;
	}
	get additionalDetails(){
		return this._additionalDetails;
	}
	set additionalDetails(value){
		if(this._additionalDetails===value)return;
		this._additionalDetails = value;
		this.bindingsHandler.changed('additionalDetails', value);
	}
	_setScopeType(value){
		if(this._scopeType===value)return;
		this._scopeType = value;
		this.bindingsHandler.changed('scopeType', this.scopeType);
		this.bindingsHandler.changed('scopeTypeSubstring', this.scopeTypeSubstring);
	}
	get scopeTypeSubstring(){
		switch(this.scopeType){
			case FlagScopeType.Message:
				return 'message';
			case FlagScopeType.User:
				return 'user';
			case FlagScopeType.Room:
				return 'room';
		}
	}
	get hasBack(){
		return this._hasBack;
	}
	_updateHasBack(){
		const current = this._hasBack;
		this._hasBack = this.summarising||(this._visibleCategoryGroup?.parent?true:false);
		if(current===this._hasBack)return;
		this.bindingsHandler.changed('hasBack', this._hasBack);
	}
	get summarising(){
		return this._summarising;
	}
	_setSummarising(value){
		if(this._summarising===value)return;
		this._summarising = value;
		this.bindingsHandler.changed('summarising', value);
		this._updateHasBack();
	}
	get selectedCategory(){
		return this._selectedCategory;
	}
	_setSelectedCategory(value){
		if(this._selectedCategory===value)return;
		this._selectedCategory = value;
		this.bindingsHandler.changed('selectedCategory', value);
	}
	_setVisibleCategoryGroup(categoryGroup){
		if(this._visibleCategoryGroup===categoryGroup)return;
		this._visibleCategoryGroup = categoryGroup;
		this.bindingsHandler.changed('categoryEntries', this.categoryEntries);
		this._updateHasBack();
	}
	show({scopeType, scopeId, scopeId2}){
		this._scopeId = scopeId;
		this._scopeId2 = scopeId2;
		this._setScopeType(scopeType);
		this._setVisibleCategoryGroup(this._rootCategories);
		this._setSelectedCategory(null);
		this._setSummarising(false);
		this.additionalDetails = null;
		this.visible = true;
	}
	back(){
		if(this._summarising){
			this._setSummarising(false);
			return;
		}
		const parent = this._visibleCategoryGroup?.parent;
		if(parent){
			this._setVisibleCategoryGroup(parent);
		}
	}
	_clickedCategory(category){
		const {childGroup, value}=category;
		this._setSelectedCategory(category);
		if(childGroup){
			this._setVisibleCategoryGroup(childGroup);
		}
		else{
			this._setSummarising(true);
		}
	}
	submit(){
		if(!this._summarising)
			throw new Error('Not summarising');
		const flagType = this.selectedCategory.value;
		this.visible = false;
		console.log({
			flagType,
			scopeType:this.scopeType,
			scopeId:this._scopeId,
			description:this.additionalDetails,
			scopeId2:this._scopeId2,
		});
		this._api.flag({
			flagType,
			scopeType:this.scopeType,
			scopeId:this._scopeId,
			description:this.additionalDetails,
			scopeId2:this._scopeId2,
		});
	}
	dispose(){
		
	}
}
exposeBinding(ReportMenuViewModel, 'instance', ()=>instance);