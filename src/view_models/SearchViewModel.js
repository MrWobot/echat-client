import eventEnable from '../core/eventEnable';
import exposeBinding from '../mvvm/exposeBinding';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import Snippet from '../models/Snippet';
import CurrentUserId from '../authentication/CurrentUserId';
import UrlParameters from '../urls/UrlParameters';
import API from '../api/API';
import SearchInProgressViewModel from './SearchInProgressViewModel';
const MAX_N_SEARCHES =3;
export default class SearchViewModel{//NOW BELONGS TO SINGLE SEARCH WINDOW
	constructor({snippetsViewModel, fixed}){
		eventEnable(this);
		enableAcceptBindings(this);
		this._snippetsViewModel = snippetsViewModel;
		this._fixed = fixed;
		this._searchText = '';
		this.pressedEnter=this.pressedEnter.bind(this);
		this.clickedSearch=this.clickedSearch.bind(this);
		this.doSearch=this.doSearch.bind(this);
		this._searchInProgressViewModelDisposed=this._searchInProgressViewModelDisposed.bind(this);
		this._addNewSearchInProgressViewModel=this._addNewSearchInProgressViewModel.bind(this);
		this._overflowSearchInProgressViewModels=this._overflowSearchInProgressViewModels.bind(this);
		this._setSearchInProgresss=this._setSearchInProgresss.bind(this);
		this._busy = false;
		this._visible = false;
		this._searchInProgressViewModels = [];
		this._textSearchExpanded=false;
		exposeBinding(this, 'busy', ()=>this.busy, (value)=>this.busy =value);
		exposeBinding(this, 'visible', ()=>this._visible, (value)=>this.visible = value);
		exposeBinding(this, 'searchText', ()=>this.searchText, (value)=>this.searchText = value);
		exposeBinding(this, 'searchInProgresss', ()=>this.searchInProgresss);
		exposeBinding(this, 'textSearchExpanded', ()=>this.textSearchExpanded, (value)=>this.textSearchExpanded = value);
		exposeBinding(this, 'showingResults', ()=>this.showingResults, (value)=>this.showingResults = value);
	}
	get fixed(){
		return this._fixed;
	}
	get searchInProgresss(){
		return this._searchInProgressViewModels;
	}
	_setSearchInProgresss(value){
		this._searchInProgressViewModels = value;
		this.bindingsHandler.changed('searchInProgresss', value);
	}
	get searchText(){
		return this._searchText;
	}
	set searchText(value){
		this._searchText = value;
		this.bindingsHandler.changed('searchText', value);
	}
	get textSearchExpanded(){
		return this._textSearchExpanded;
	}
	set textSearchExpanded(value){
		if(this._textSearchExpanded===value)return;
		this._textSearchExpanded = value;
		this.bindingsHandler.changed('textSearchExpanded', value);
	}
	get showingResults(){
		return this._showingResults;
	}
	set showingResults(value){
		if(this._showingResults===value)return;
		this._showingResult = value;
		this.bindingsHandler.changed('showingResults', value);
	}
	get busy(){
		return this._busy;
	}
	set busy(value){
		if(this._busy===value)return;
		this._busy = value;
		this.bindingsHandler.changed('busy', value);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	pressedEnter(){
		this.doSearch();
	}
	clickedSearch(){
		if(this.textSearchExpanded)
			this.doSearch();
		else{
			this.textSearchExpanded= true;
			this.dispatchEvent({type:'focusTextBox'});
		}
	}
	doSearch(){
		const currentUserId = CurrentUserId.get();
		if(!currentUserId)return;
		API.searchString({
			string:this.searchText,
			searchFlags:0,
			maxDepth:0,
			snippetIdsFrom:[currentUserId],
			desiredBatchSize:5
		}).then((searchVirtualSocket)=>{
			const searchInProgressViewModel = new SearchInProgressViewModel({
				searchVirtualSocket, snippetsViewModel:this._snippetsViewModel,
				searchString:`"${this.searchText}"`});
			this._addNewSearchInProgressViewModel(searchInProgressViewModel);
			this.visible = true;
		}).catch(console.error);
	}
	_addNewSearchInProgressViewModel(searchInProgressViewModel){
		searchInProgressViewModel.addEventListener('dispose', this._searchInProgressViewModelDisposed);
		const searchInProgresss = this.searchInProgresss;
		searchInProgressViewModel.activeInUI = true;
		searchInProgresss.push(searchInProgressViewModel);
		this._overflowSearchInProgressViewModels();
		this._setSearchInProgresss(searchInProgresss);
	}
	_overflowSearchInProgressViewModels(){
		while(this._searchInProgressViewModels.length>MAX_N_SEARCHES){
			this._searchInProgressViewModels[0].dispose();
			this._searchInProgressViewModels.splice(0, 1);
		}
	}
	_searchInProgressViewModelDisposed({model}){
		model.removeEventListener('dispose', this._searchInProgressViewModelDisposed);
		const searchInProgresss = this.searchInProgresss;
		const index = searchInProgresss.indexOf(model);
		if(index<0)return;
		searchInProgresss.splice(index, 1);
		this._setSearchInProgresss(searchInProgresss);
		if(model===this._latestSearch){
			this._setLatestSearch(null);
		}
		if(searchInProgresss.length<1)
			this.visible = false;
	}
}