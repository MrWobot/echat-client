import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import isNotNullOrUndefined   from '../../core/isNotNullOrUndefined';
import Category from '../../components/Category';
import Group from '../../components/Group';
import FieldType from '../../enums/FieldType';
import IconField from '../../components/IconField';
import UserProfilePicture from './UserProfilePicture';
import createNoEntries from '../../components/createNoEntries';
import OrderedItems from '../../tippler_ui/OrderedItems';
import './UserProfile_Pictures.css';
export default class UserProfile_Pictures{
	constructor({model}){
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this.dispose = this.dispose.bind(this);
		this._createPictureView = this._createPictureView.bind(this);
		this._element = E.div('user-profile-pictures');
		this._controlsElement = E.div('controls');
		this._entriesElement = E.div('entries');
		this._buttonAdd = _createImageHoverButton(i('Add'), i('AddHover'), 'button-add', model.addProfilePicture,
			disposes, true);
		this._controlsElement.appendChild(this._buttonAdd);
		this._element.appendChild(this._controlsElement);
		this._element.appendChild(this._entriesElement);
		const isMine = model.isMine;
		this._widthCssUpdater = new WidthCssUpdater({element:this._element, disposes, minWidths:[400,600,800]});
		this._orderedItemsPictures = new OrderedItems({element:this._entriesElement, model, propertyNameItems:'pictures',
			createView:this._createPictureView});
		const noEntriesElement = createNoEntries({
			me:this, 
			text:'No pictures',
			propertyNameHasEntries:'hasPictures',
			model
		});
		this._element.appendChild(noEntriesElement);
	}
	showing(){
		setTimeout(this._widthCssUpdater.update, 0);
	}
	get element(){
		return this._element;
	}
	dispose(){
		if(this._element.parentNode)
			this._element.parentNode.removeChild(this._element);
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
	_createPictureView(model){
		const view = new UserProfilePicture({model});
		this._entriesElement.appendChild(view.element);
		return view;
	}
}