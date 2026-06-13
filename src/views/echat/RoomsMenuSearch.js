import E from '../../ui_core/E';
import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import TextBox from '../../tippler_ui/TextBox';
import OrderedItems from '../../tippler_ui/OrderedItems';
import RoomsMenuCategoryWithEntries from './RoomsMenuCategoryWithEntries';
import RoomSummary from './RoomSummary';
import MultiSelect from '../../tippler_ui/MultiSelect';
import Scroller from '../../components/Scroller';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import HashTagScopeTypes from '../../enums/HashTagScopeTypes';
import HashTagSearchMenuScopeType from './HashTagSearchMenuScopeType';
import HashTagSearchMenuChatRoomMessages from './HashTagSearchMenuChatRoomMessages';
import HashTagSearchChatRoomEntry from './HashTagSearchChatRoomEntry';
export default class RoomsMenuSearch{
	constructor({model}){
		this.dispose= this.dispose.bind(this);
		const disposes = (this._disposes = []);
		this._element = E.div('category');
		this._element.classList.add('hash-tag-search');
		const searchBarElement = E.div('search-bar');
		this._element.appendChild(searchBarElement);
		const prefixElement = E.div('prefix');
		prefixElement.textContent = '#';
		searchBarElement.appendChild(prefixElement);
		const textBoxSearchText = (
			this._textBox = new TextBox({
				className:'search-text',  
				placeholder:'Type here...', 
				propertyName:'searchText', 
				model
			}));
		const multiSelectScopeTypesToSearch = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				propertyNameItems:'scopeTypes', propertyNameSelectedValues:'scopeTypesToSearch',
				className:'id-types'});
		[textBoxSearchText, multiSelectScopeTypesToSearch]
			.forEach(c=>{
				disposes.push(c.dispose);
				searchBarElement.appendChild(c.element);
			});
		const clearButton = _createImageHoverButton(
			i('Cross2'), i('Cross3'), 'clear-button', model.clear, disposes, true);
		model.addEventListener('clear', ()=>this._textBox.element.focus());
		searchBarElement.appendChild(clearButton);
		PropertyBindingFactory.standard(this, model, 'clearVisible', (clearVisible)=>{
			_addElseRemoveClass(clearVisible, 'clear-visible', searchBarElement);
		});
		const childrenElement = E.div('children');
		this._scroller = new Scroller({childElement:childrenElement});
		this._whenFinishedModifyingEntries = new WhenFinishedModifying({delay:0, callback:this._scroller.resize});
		this._element.appendChild(this._scroller.element);
		[
			new HashTagSearchMenuScopeType({
				title:'Chat Rooms',
				menuModel:model,
				scopeType:HashTagScopeTypes.ChatRoom,
				model:model.chatRooms,
				createEntry:(p)=>new HashTagSearchChatRoomEntry({model:p
					, callbackChanged:this._whenFinishedModifyingEntries.trigger})
			}),
			new HashTagSearchMenuScopeType({
				title:'Chat Room Messages', 
				menuModel:model,
				scopeType:HashTagScopeTypes.ChatRoomMessage,
				model:model.messages, 
				createEntry:(p)=>new HashTagSearchMenuChatRoomMessages({model:p
					, callbackChanged:this._whenFinishedModifyingEntries.trigger})
			})
		].forEach(c=>{
			disposes.push(c.dispose);
			childrenElement.appendChild(c.element);
		});
		model.addEventListener('resizeScroller', ()=>{
			console.log('resizing scroller');
			this._scroller.resize();
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}