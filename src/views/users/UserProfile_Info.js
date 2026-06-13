import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import isNotNullOrUndefined   from '../../core/isNotNullOrUndefined';
import Category from '../../components/Category';
import Group from '../../components/Group';
import FieldType from '../../enums/FieldType';
import IconField from '../../components/IconField';
export default class UserProfile_Info{
	constructor({model}){
		const disposes = [];
		this._disposes =  disposes;
		this._model = model;
		this.dispose= this.dispose.bind(this);
		this._element = E.div('info');
		const isMine = model.isMine;
		this._widthCssUpdater = new WidthCssUpdater({element:this._element, disposes, minWidths:[450,700,950]});
		setTimeout(this._widthCssUpdater.update, 0);
		const group = UserProfile_Info._getGroup(isMine);
		const createVisibleToField = UserProfile_Info._get_createVisibleToIconField({model, isMine, disposes});
		const isVisibleIfNotUndefinedNullOrEmptyString = isMine?null:(value)=>!isNullOrUndefined(value)||value!=='';
		const basicsChildren = isMine?[
				group(new IconField({model, icon:i('NameBadge'), editable:isMine, 
					cssClass:'full-width', disposes,
					title:'Username', propertyName:'username',
					cssClass:'username', methodNameFinishedEditing:'finishedEditing',
					type:FieldType.Text, editable:true
				})),
				group(
					new IconField({model, icon:i('NameBadge'), editable:isMine, 
						cssClass:'full-width', disposes,
						title:'Title', propertyName:'title', propertyNameItems:'titles',
						cssClass:'title', methodNameFinishedEditing:'finishedEditing',
						type:isMine?FieldType.Select:FieldType.Text
					}),
					createVisibleToField('title')
				),
				group(
					new IconField({model, icon:i('NameBadge'), editable:isMine, 
						cssClass:'full-width', disposes,
						title:'First name', propertyName:'firstName', cssClass:'first-name',
						methodNameFinishedEditing:'finishedEditing'
					}),
					createVisibleToField('firstName')
				),
				group(
					new IconField({model, icon:i('NameBadge'), editable:isMine, 
						cssClass:'full-width', disposes,
						title:'Middle name', propertyName:'middleNamesSingleString', cssClass:'middle-names',
						methodNameFinishedEditing:'finishedEditing'
					
					}),
					createVisibleToField('middleNames')
				),
				group(
					new IconField({model, icon:i('NameBadge'), editable:isMine, 
						cssClass:'full-width', disposes,
						title:'Surname', propertyName:'surname', editable:isMine, cssClass:'surname',
						methodNameFinishedEditing:'finishedEditing'
					}),
					createVisibleToField('surname')
				)
			]:
			[
				group(
				new IconField({model, icon:i('NameBadge'), title:'Username', propertyName:'username',
					editable:false, cssClass:'username', disposes,
					methodNameFinishedEditing:'finishedEditing', isVisible:isVisibleIfNotUndefinedNullOrEmptyString})
					,
				new IconField({model, icon:i('NameBadge'), title:'Name', propertyName:'name',
					editable:false, cssClass:'name', disposes,
					methodNameFinishedEditing:'finishedEditing', isVisible:isVisibleIfNotUndefinedNullOrEmptyString})
				)
			];
			const propertyNameGender = isMine?'gender':'genderString';
		basicsChildren.push(
				group(new IconField({model, icon:i('Gender'), title:'Gender', 
					propertyName:propertyNameGender, disposes,
					propertyNameItems:'genders', editable:isMine, cssClass:'', type:isMine?FieldType.Select:FieldType.Text,
					methodNameFinishedEditing:'finishedEditing', propertyNameVisible:isMine?null:'genderVisible'}),
					createVisibleToField(propertyNameGender)));
		this._categories = [
			new Category({name:'Basics', cssClass:'basics', model, propertyNameVisible:isMine?null:'basicsVisible', children:basicsChildren}),
			new Category({name:isMine?'About Me':'About', cssClass:'about', model, propertyNameVisible:isMine?null:'aboutVisible', children:[
				group(new IconField({model, icon:i('Profile'), propertyName:'aboutYou', editable:isMine,
				cssClass:'about-you', multiLine:true, methodNameFinishedEditing:'finishedEditing',
				disposes, propertyNameVisible:isMine?null:'aboutYouVisible'}),
				createVisibleToField('aboutYou'))
			]}),
			new Category({name:'Location', cssClass:'location', model, propertyNameVisible:isMine?null:'locationVisible', children:[
				group(new IconField({model, icon:i('Location'), propertyName:'location', title:'Location',
					type:FieldType.Location,
					editable:isMine, cssClass:'location',
					disposes, methodNameFinishedEditing:'finishedEditing',
					propertyNameVisible:isMine?null:'locationVisible'}),
				createVisibleToField('location')),
			]}),
			new Category({name:'Contact', cssClass:'contacts', model, propertyNameVisible:isMine?null:'contactVisible', children:[
				group(new IconField({model, icon:i('PersonalEmail'), propertyName:'contactEmail', title:'Email', 
					editable:isMine, cssClass:'personal-email', validate:true,
					disposes, methodNameFinishedEditing:'finishedEditing',
					propertyNameVisible:isMine?null:'contactEmailVisible'}),
				createVisibleToField('contactEmail')),
				group(new IconField({model, icon:i('PersonalPhone'), propertyName:'mobilePhoneNumber', 
					title:'Mobile Phone', editable:isMine, cssClass:'mobile-phone',
					validate:true, disposes,
					methodNameFinishedEditing:'finishedEditing',
					propertyNameVisible:isMine?null:'mobilePhoneNumberVisible'}),
				createVisibleToField('mobilePhoneNumber')),
				group(new IconField({model, icon:i('WorkEmail'), propertyName:'workEmail', title:'Work Email',
					editable:isMine, cssClass:'work-email', validate:true, methodNameFinishedEditing:'finishedEditing',
					propertyNameVisible:isMine?null:'workEmailVisible', disposes}),
				createVisibleToField('workEmail', true)),
				group(new IconField({model, icon:i('WorkPhone'), propertyName:'workPhoneNumber', title:'Work Phone',
					editable:isMine, cssClass:'work-phone', validate:true,
					methodNameFinishedEditing:'finishedEditing', disposes,
					propertyNameVisible:isMine?null:'workPhoneNumberVisible'}),
				createVisibleToField('workPhoneNumber', true))
			]})
		];
		this._categories.forEach(category=>this._element.appendChild(category.element));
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
	static _get_createVisibleToIconField({model, isMine, disposes}){
		if(!isMine)
			return ()=>null;
		return (propertyNameFor, defaultAbove)=>{
			return new IconField({model, icon:i('Eye'), title:'visibility', propertyName:propertyNameFor+'VisibleTo', editable:true, cssClass:'visible-to',
					propertyNameItems:'visibleTos', type:FieldType.MultiSelect, disposes,
					methodNameFinishedEditing:'finishedEditing', defaultAbove})
		};
	}
	static _getGroup(isMine){
		return (...args)=>{
			const children = args.filter(isNotNullOrUndefined);
			if(children.length<1)return null;
			if(children.length<2)return children[0];
			return new Group(children);
		};
	}
}