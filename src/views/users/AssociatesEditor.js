import E from '../../ui_core/E';
import _createImageButton  from '../../ui_core/_createImageButton';
import AssociateEntryType  from '../../enums/AssociateEntryType';
import PropertyBindingFactory  from '../../mvvm/PropertyBindingFactory';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import i from '../../ui_core/i';
import AssociatesMenu  from './AssociatesMenu';
import AddAssociates  from './AddAssociates';
import AssociateEntries  from './AssociateEntries';
import UserProfile   from './UserProfile';
import _createImageHoverTextButton   from '../../ui_core/_createImageHoverTextButton';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import './AssociatesEditor.css';
import UserButtonAndPanelEntries from './UserButtonAndPanelEntries';
export default class AssociatesEditor{
	constructor({model, element}){
		this._model = model;
		this._element = element;
		const disposes = [];
		this._disposes =  disposes;
		this._associateEntryTypeVisibleChanged = this._associateEntryTypeVisibleChanged.bind(this);
		this.dispose= this.dispose.bind(this);
		const menuElement = (this._menuElement = E.div('menu'));
		menuElement.classList.add('auto-height');
		this._element.appendChild(menuElement);
		this._mainElement = E.div('main');
		const addAssociates = new AddAssociates({
			model
		});
		disposes.push(addAssociates.dispose);
		this._mainElement.appendChild(addAssociates.element);
		this._element.appendChild(this._mainElement);
		this._mapAssociateEntryTypeToEntries = new Map();
		UserButtonAndPanelEntries.forEach(({propertyNameEntries, title, associateEntryType,
			methodName, img, imgHover})=>{
			const menuButton = _createImageHoverTextButton(img, imgHover, 
				AssociateEntryType.getCssClass(associateEntryType)+'s-button', 
				model[methodName], disposes,  title);
			this._menuElement.appendChild(menuButton);
			if(propertyNameEntries){
				const associateEntries = new AssociateEntries({
					model, propertyNameEntries, associateEntryType
				});
				disposes.push(associateEntries.dispose);
				this._mainElement.appendChild(associateEntries.element);
				this._mapAssociateEntryTypeToEntries.set(associateEntryType, associateEntries);
			}
		});
		PropertyBindingFactory.standard(this, model, 'associateEntryTypeVisible',
			this._associateEntryTypeVisibleChanged);
		this._widthCssUpdater = new WidthCssUpdater({
			element:this._element,
			disposes, 
			minWidths:[500, 750], widthProfile:'associates-editor'
		});
		model.addEventListener('showing', ()=>{
			setTimeout(this._widthCssUpdater.update, 0);
			console.log('UPDATE');
		});
	}
	_associateEntryTypeVisibleChanged(value){
		if(this._currentAssociateEntryTypeVisibleCssClass)
			this._element.classList.remove(this._currentAssociateEntryTypeVisibleCssClass);
		if(isNullOrUndefined(value))		
			this._currentAssociateEntryTypeVisibleCssClass = 'associates-menu-visible';
		else
			this._currentAssociateEntryTypeVisibleCssClass = AssociateEntryType.getCssClass(value)+'s-visible';
		this._element.classList.add(this._currentAssociateEntryTypeVisibleCssClass);
		this._mapAssociateEntryTypeToEntries.get(value)?.resize();
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
		this._children.forEach(c=>c.dispose());
	}
}