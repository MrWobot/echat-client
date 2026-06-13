import eventEnable from '../core/eventEnable';
import HashBuilder from '../core/HashBuilder';
import WhenFinishedModifying from '../core/WhenFinishedModifying';
import exposeBinding from '../mvvm/exposeBinding';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
export default class CompactSnippetViewModel{
	constructor({snippetMessage, callbackClicked}){
		this._snippetMessage = snippetMessage;
		this._callbackClicked = callbackClicked;
		this.clicked= this.clicked.bind(this);
		this.newSnippetMessage= this.newSnippetMessage.bind(this);
		this._dispatchChanged= this._dispatchChanged.bind(this);
		this.dispose= this.dispose.bind(this);
	}
	get id(){
		return this._snippetMessage.id;
	}
	get flags(){
		return this._snippetMessage.flags;
	}
	get name(){
		return this._snippetMessage.name;
	}
	get content(){
		return this._snippetMessage.content;
	}
	clicked(){
		this._callbackClicked(this);
	}
	newSnippetMessage(snippetMessage){
		this._snippetMessage = snippetMessage;
		this._dispatchChanged();
	}
	_dispatchChanged(){
		this.dispatchEvent('changed', {});
	}
	dispose(){
		
	}
}