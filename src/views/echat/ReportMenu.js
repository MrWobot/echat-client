import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import i from '../../ui_core/i';
import _dynamicIcon from '../../ui_core/_dynamicIcon';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import OrderedItems from '../../tippler_ui/OrderedItems';
import TextBox from '../../tippler_ui/TextBox';
import Scroller from '../../components/Scroller';
import ReportMenuCategory from './ReportMenuCategory';
import './ReportMenu.scss';
export default class ReportMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'report-menu',
			title:'Report',
			hideOnClickedOff:false,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this.dispose= this.dispose.bind(this);
		this._selectedCategoryChanged = this._selectedCategoryChanged.bind(this);
		const disposes = this._disposes;
		const alertElement = _dynamicIcon('alert', 'AlertErrorColor', disposes);
		this._headingElement.insertBefore(alertElement, this._headingElement.childNodes[0]);
		this._buttonBack = _createImageHoverButton(i('Back'), i('BackHover'), 'button-back', model.back, disposes);
		this._buttonBack.classList.add('title-button');
		this._headingElement.insertBefore(this._buttonBack, this._headingElement.childNodes[0]);
		const contentElement = E.div('content');
		const urgentElement = E.div('urgent');
		const categoryEntries = E.div('category-entries');
		urgentElement.textContent='If someone is in immediate danger please find help before reporting!';
		const summaryElement = E.div('summary');
		const summarySubheadingElement = E.div('subheading');
		summarySubheadingElement.textContent = 'Review your report';
		const summarySubheading2Element = E.div('subheading-2');
		summarySubheading2Element.textContent = 'By submitting this report, you affirm that it is accurate and made in good faith. Please adhere to our community guidelines and refrain from submitting duplicate or false reports.';
		this._summaryDiagramElement = E.div('diagram');
		this._summaryAdditionalDetailsTextBox = new TextBox({
			model,
			placeholder:'Type any additional details here...', 
			className:'additional-details',
			propertyName:'additionalDetails',
			isTextArea:true,
			autoHeight:true,
			propertyNameReadOnly:'busy'
		});
		const submitButton = E.button('submit');
		submitButton.textContent = 'Submit report';
		submitButton.addEventListener('click', model.submit);
		[summarySubheadingElement, summarySubheading2Element, this._summaryDiagramElement, this._summaryAdditionalDetailsTextBox.element, submitButton]
			.forEach(e=>summaryElement.appendChild(e));
		[urgentElement, categoryEntries, summaryElement]
			.forEach(e=>contentElement.appendChild(e));
		this._orderedItems = new OrderedItems({
			element:categoryEntries, 
			model,
			propertyNameItems:'categoryEntries', 
			createView:(model)=>new ReportMenuCategory({model})
		});
		this._scroller = new Scroller({childElement:contentElement});
		this._innerElement.appendChild(this._scroller.element);
		PropertyBindingFactory.standard(this, model, 'hasBack', (hasBack)=>_addElseRemoveClass(hasBack, 'has-back', this._menuElement));
		PropertyBindingFactory.standard(this, model, 'scopeTypeSubstring', (scopeTypeSubstring)=>{
			this._titleElement.textContent = isNullOrUndefined(scopeTypeSubstring)?'Report':`Report ${scopeTypeSubstring}`;
		});
		PropertyBindingFactory.standard(this, model, 'selectedCategory', this._selectedCategoryChanged);
		this._bindingSummarising = PropertyBindingFactory.standard(this, model,
			'summarising', (summarising)=>_addElseRemoveClass(summarising, 'summarising', this._menuElement));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._summaryAdditionalDetailsTextBox.dispose();
		this._orderedItems.dispose();
		this._scroller.dispose();
		this.myBindings?.dispose();
		super.dispose();
	}
	_selectedCategoryChanged(category){
		this._summaryDiagramElement.innerHTML = null;
		const categories = [];
		while(category){
			categories.push(category);
			category = category.parent;
		}
		categories.reverse();
		let i=0;
		while(i<categories.length){
			if(i>0){
				this._summaryDiagramElement.appendChild(E.div('linker'));
			}
			const category = categories[i];
			const categoryElement = E.div('category');
			categoryElement.textContent = category.text;
			this._summaryDiagramElement.appendChild(categoryElement);
			i++;
		}
	}
}